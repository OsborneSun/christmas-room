// The cat is constructed from original geometry in cushion-local millimetres.
function orangeCatCamera(ratio){
 return [[466,503,1678],[283,236,545],Math.max(29,Math.atan(342/1160/ratio)*360/Math.PI)]
}

function mountOrangeCat(a,cushion){
 const {T,V,rgb,group,mesh,tube,shade,bind,tick,elapsed}=a
 cushion.position.set(273,10,542);cushion.scale.setScalar(.843);cushion.rotation.y=.09
 bind(cushion,'cat','炉边橘猫',[0,232,15])
 const cat=group(cushion,-26,154,-10)
 cat.name='hearth-cat'
 cat.rotation.y=.94

 const fur=new T.MeshPhongMaterial({vertexColors:true,shininess:11,specular:rgb(0x512c19)})
 fur.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 coatPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoatPoint=position;')
  shader.fragmentShader='varying vec3 coatPoint;\n'+shader.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`
   vec3 hair=floor(coatPoint*vec3(1.1,.49,1.22));
   float grain=fract(sin(dot(hair,vec3(12.9898,74.117,43.155)))*43758.5453)-.5;
   float nap=1.-smoothstep(1300.,3100.,length(vViewPosition));
   float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   outgoingLight=outgoingLight*(1.+grain*.24*nap)+diffuseColor.rgb*(.22+rim*vec3(.26,.145,.064));
   gl_FragColor=vec4(outgoingLight,diffuseColor.a);`)
 }
 const deep=rgb(0xb45d29),orange=rgb(0xf0a358),cream=rgb(0xffe5b9),stripe=rgb(0x8c3f21)
 const painted=new T.Color()
 function colorAt(y,phase,pale,strength,index){
  const hair=Math.sin(index*2.399)*.044+Math.sin(index*.477)*.023
  painted.copy(deep).lerp(orange,smooth((y+1)*.55)).lerp(cream,pale)
  const bar=smooth((Math.cos(phase)-.22)/.66)
  painted.lerp(stripe,Math.min(.84,bar*strength*(1-pale*.93))).multiplyScalar(1+hair)
  return painted
 }
 function coat(parent,name,at,dimensions,paint,shape){
  const [w,h,d]=dimensions,g=new T.SphereGeometry(1,48,34)
  const p=g.attributes.position,c=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const v=shape?shape(x,y,z):[x*w,y*h,z*d]
   p.setXYZ(i,...v)
   paint(x,y,z,i).toArray(c,i*3)
  }
  g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals()
  const o=mesh(parent,g,fur,...at);o.name=name;o.castShadow=true
  return o
 }
 const body=bind(group(cat,0,88,-56),'pet-body','摸摸身体',[-24,49,-18])
 coat(body,'弧形虎斑', [0,0,0], [128,78,217],(x,y,z,i)=>{
  const pale=(1-smooth((y+.72)/.39))*.83
  const band=21*z+3.0*y+.92*Math.sin(x*7.4+y*4.7)+.44*Math.sin(z*23+y*4)
  return colorAt(y,band,pale,.72,i)
 },(x,y,z)=>[x*(127-13*z)+15*z,y*(77-8*z)+9*z,z*217])
 const breast=coat(body,'奶油色胸口',[13,-23,139],[79,61,82],(x,y,z,i)=>{
  const pale=smooth((z+.36)/.9)*smooth((.69-y)/.61)*(1-smooth((Math.abs(x)-.51)/.45))
  return colorAt(y,7*z+4.4*y+Math.sin(x*8),.24+.75*pale,.26,i)
 })
 breast.rotation.x=-.12

 const paws=[]
 for(const side of [-1,1]){
  const front=group(body,12+side*43,-61,181+(side>0?9:0))
  coat(front,'奶油前爪',[0,0,0],[33,22,58],(x,y,z,i)=>colorAt(y,9*z+2*y,smooth((z+.44)/.91)*.96,.28,i))
  for(const x of [-8,9])tube(front,0xbc8050,[[x,7,54],[x,11,50],[x*1.07,14,45]],.65,6)
  paws.push(front)
 }
 const hock=group(body,-88,-57,-91)
 coat(hock,'蜷起的后爪',[0,0,0],[46,30,70],(x,y,z,i)=>colorAt(y,12*z+2.6*y,smooth((z+.16)/.87)*.88,.42,i))

 const head=bind(group(cat,13,111,166),'pet-head','摸摸头',[-21,15,43])
 coat(head,'橘色圆脸',[0,0,0],[91,68,83],(x,y,z,i)=>{
  const whiteMuzzle=smooth((z+.33)/.83)*(1-smooth((y+.5)/.54))
  const cheekMark=19*y+5*z+1.7*Math.sin(Math.abs(x)*5.6)
  const crown=1-smooth((.48-y)/.52)
  const phase=lerp(cheekMark,20*Math.abs(x)-4*y+3*z,crown)
  return colorAt(y,phase,whiteMuzzle*.98,.65,i)
 })
 const jaw=group(head,0,-44,40)
 coat(jaw,'下巴',[0,0,24],[45,23,37],(x,y,z,i)=>colorAt(y,0,.96,.12,i))
 for(const side of [-1,1]){
  coat(head,'胡须垫',[side*24,-27,69],[31,23,24],(x,y,z,i)=>colorAt(y,0,.95,.05,i))
  for(let i=0;i<3;i++){
   const x=side*(41+i*4),y=-19-i*7
   tube(head,0xffe7b6,[[x,y,87-i*3],[side*69,y+i*4,96],[side*(108+i*8),y+11-i*9,90-i*7]],.78,13)
  }
 }
 const nose=new T.Shape()
 nose.moveTo(-13,3);nose.bezierCurveTo(-15,10,15,10,13,3);nose.quadraticCurveTo(0,-13,-13,3)
 mesh(head,new T.ExtrudeGeometry(nose,{depth:3,bevelThickness:1.3,bevelSize:1.4,bevelSegments:3,steps:1,curveSegments:8}),0x965241,0,-23,91)
 tube(head,0x784832,[[0,-29,93],[0,-36,92],[0,-40,89]],1,7)
 for(const side of [-1,1])tube(head,0x855038,[[0,-40,89],[side*9,-44,91],[side*20,-42,89]],.85,8)
 const tongue=mesh(jaw,new T.SphereGeometry(1,16,10),0xe49789,0,-1,56)
 tongue.scale.set(10,5,14);tongue.visible=false

 function earShape(inner){
  const shape=new T.Shape()
  if(inner){
   shape.moveTo(-16,11);shape.bezierCurveTo(-12,23,-7,32,2,40)
   shape.bezierCurveTo(11,36,19,19,18,9);shape.quadraticCurveTo(1,1,-16,11)
  }else{
   shape.moveTo(-29,4);shape.bezierCurveTo(-26,21,-11,47,1,52)
   shape.bezierCurveTo(13,56,31,17,30,4);shape.quadraticCurveTo(18,-15,-29,4)
  }
  return new T.ExtrudeGeometry(shape,{depth:inner?3:11,steps:1,bevelThickness:inner?2:5,bevelSize:inner?2:5,bevelSegments:4,curveSegments:10})
 }
 const shell=earShape(false),lining=earShape(true),ears=[],eyes=[]
 const glossy=new T.MeshPhongMaterial({color:rgb(0x837336),emissive:rgb(0x514315),emissiveIntensity:.26,shininess:105,specular:rgb(0xffe4aa)})
 for(const side of [-1,1]){
  const ear=group(head,side*53,43,-14)
  ear.rotation.z=-side*.275
  const outer=mesh(ear,shell,0xc56b33);outer.castShadow=true
  mesh(ear,lining,0xc08268,1,1,11)
  for(let f=0;f<3;f++)tube(ear,0xf6ca9c,[[-13+7*f,12,16],[-10+6*f,18,17],[-9+6*f,23,15]],.65,6)
  ears.push(ear)

  const socket=group(head,side*37,12,72)
  socket.rotation.y=side*.39;socket.rotation.z=side*.05
  const open=group(socket),closed=group(socket)
  function eyePart(color,x,y,z,xScale,yScale,zScale){
   const o=mesh(open,new T.SphereGeometry(1,22,15),color,x,y,z)
   o.scale.set(xScale,yScale,zScale);return o
  }
  eyePart(0x48271c,0,0,1.5,19,11.4,4.2)
  eyePart(glossy,1.1,0,4.0,13.8,9.3,3.0)
  eyePart(0x251a16,1.7,0,6.1,3.6,8.2,1.5)
  eyePart(0xffecd4,-4,3,6.4,2.4,2,1.0)
  eyePart(0xffe4a6,4.5,-2,6.8,1,1,.8)
  tube(closed,0x754024,[[-18,2,4],[-8,-1.8,7],[2,-2.2,8],[13,.1,5],[18,2.4,2]],1.35,16)
  eyes.push({open,closed})
 }

 // A continuous tube keeps the striped tail rounded as a flick travels toward its tip.
 const tailPoints=[[-48,87,-225],[-120,51,-231],[-167,22,-171],[-174,21,-85],[-165,22,15],[-142,23,116],[-90,21,182]]
 const path=new T.CatmullRomCurve3(tailPoints.map(point=>V(...point)))
 const rows=48,sides=16
 const tailGeo=new T.BufferGeometry()
 const positions=new Float32Array((rows+1)*sides*3),normals=new Float32Array(positions.length),colors=new Float32Array(positions.length)
 const indices=[],rest=[]
 for(let i=0;i<=rows;i++){
  const u=i/rows
  rest.push(path.getPointAt(u))
  const huePhase=u*46
  for(let k=0;k<sides;k++){
   const v=k/sides*tau,j=i*sides+k,next=i*sides+(k+1)%sides
   colorAt(Math.sin(v),huePhase+.46*Math.cos(v),smooth((u-.88)/.12)*.38,.69,j).toArray(colors,j*3)
   if(i<rows)indices.push(j,next,j+sides,next,next+sides,j+sides)
  }
 }
 tailGeo.setIndex(indices)
 tailGeo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage))
 tailGeo.setAttribute('normal',new T.BufferAttribute(normals,3).setUsage(T.DynamicDrawUsage))
 tailGeo.setAttribute('color',new T.BufferAttribute(colors,3))
 tailGeo.boundingSphere=new T.Sphere(V(-94,50,-26),278)
 const tail=bind(mesh(cat,tailGeo,fur),'pet-tail','摸摸尾巴',[-165,29,31])
 tail.castShadow=true
 const posed=rest.map(p=>p.clone()),direction=V(),horizontal=V(),vertical=V(),normal=V()
 function curveTail(swing,t){
  for(let i=0;i<=rows;i++){
   const u=i/rows,p=rest[i]
   posed[i].set(p.x+swing*u*Math.cos(t*7-u*3)*32,p.y+Math.abs(swing)*u*u*(36+19*Math.sin(t*7-u*4)),p.z+swing*u*Math.sin(t*7-u*3)*19)
  }
  for(let i=0;i<=rows;i++){
   const u=i/rows,p=posed[i]
   direction.subVectors(posed[Math.min(rows,i+1)],posed[Math.max(0,i-1)]).normalize()
   horizontal.set(direction.z,0,-direction.x).normalize()
   vertical.crossVectors(direction,horizontal).normalize()
   const cap=clamp((u-.81)/.19)
   const radius=(39-21*u)*Math.sqrt(Math.max(.0001,1-cap*cap))
   for(let k=0;k<sides;k++){
    const v=k/sides*tau,j=(i*sides+k)*3
    normal.copy(horizontal).multiplyScalar(Math.cos(v)).addScaledVector(vertical,Math.sin(v))
    normal.toArray(normals,j)
    positions[j]=p.x+radius*normal.x;positions[j+1]=p.y+radius*normal.y;positions[j+2]=p.z+radius*normal.z
   }
  }
  tailGeo.attributes.position.needsUpdate=tailGeo.attributes.normal.needsUpdate=true
 }

 const contact=shade(-10,-12,349,593,-1,cat)
 contact.raycast=()=>{};contact.material=contact.material.clone();contact.material.opacity=.60
 let last=-100,priorTouch=-100,startingEye=0,wasActive=false
 cat.userData.aperture=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function animate(t,first=false){
  const ages=['pet-head','pet-body','pet-tail'].map(key=>elapsed(key,t))
  const age=Math.min(...ages),kind=ages.indexOf(age)
  const active=age<4.6,close=cam==='cat'
  if(!first&&(!active&&!wasActive&&!close||t-last<1/32))return
  last=t;wasActive=active
  if(active&&t-age>priorTouch+.001){startingEye=cat.userData.aperture;priorTouch=t-age}
  const ramp=(begin,end)=>smooth((age-begin)/(end-begin))
  const env=(begin,rise,hold,end)=>ramp(begin,rise)*(1-ramp(hold,end))
  const awake=env(.02,.42,3.32,4.48)
  const rub=kind===0?env(.18,.73,1.53,2.57):0
  const stretch=kind===1?env(.2,.71,1.75,2.62):0
  const lookBack=kind===2?env(.11,.54,1.30,2.67):0
  const blink=env(1.15,1.30,1.39,1.59)*.76
  const eye=lerp(startingEye,.94,ramp(0,.34))*(1-ramp(3.39,4.28))*(1-blink)
  cat.userData.aperture=active?eye:0
  for(const {open,closed} of eyes){
   open.visible=cat.userData.aperture>.075;closed.visible=!open.visible
   open.scale.y=Math.max(.085,cat.userData.aperture)
  }
  const breath=reduced.matches?0:Math.sin(t*2.1)
  body.scale.y=1+.017*breath
  head.position.y=111+3*breath+42*awake+12*rub
  head.rotation.set(.06-.25*awake-.12*rub+.09*stretch,-.045+.56*lookBack-.18*rub,.03+.16*rub-.13*lookBack)
  ears.forEach((ear,i)=>{
   const side=i?1:-1
   ear.rotation.z=-side*.275+side*(.10*rub+.16*lookBack)
   ear.rotation.x=.10*awake+.22*env(.03+i*.10,.16+i*.11,.29+i*.10,.59+i*.12)
  })
  paws.forEach((paw,i)=>{
   const step=Math.max(0,Math.sin(age*7+i*PI))*stretch
   paw.position.y=-61+17*step
   paw.position.z=181+(i?9:0)+25*step
  })
  const lick=kind===1?env(1.93,2.10,2.19,2.45):0
  tongue.visible=lick>.07
  tongue.position.z=56+14*lick
  jaw.rotation.x=.11*rub+.29*lick
  curveTail((.07*awake+.45*lookBack+.19*stretch)*(reduced.matches?.2:1),t)
 }
 animate(0,true)
 tick.push(animate)
}
