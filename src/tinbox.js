// Original holly and snowflake medallion, drawn into the curved lid's existing UV space.
function drawHollyLid(c,w,h){
 c.scale(w/852,h/644)
 const light=c.createRadialGradient(425,292,30,426,316,425)
 light.addColorStop(0,'#fff2d7');light.addColorStop(.76,'#f0dfb9');light.addColorStop(1,'#dfc49b')
 c.fillStyle=light;c.fillRect(0,0,852,644)
 for(const [rx,ry,weight] of [[343,239,4],[331,227,1.7]]){
  c.beginPath();c.ellipse(426,322,rx,ry,0,0,tau)
  c.strokeStyle='#ab7541';c.lineWidth=weight;c.stroke()
 }
 const branches=side=>{
  c.save();c.translate(426,321);c.scale(side,1)
  c.lineCap='round';c.strokeStyle='#54744f';c.lineWidth=4
  c.beginPath();c.moveTo(30,167);c.bezierCurveTo(162,177,247,96,247,-33);c.bezierCurveTo(248,-82,227,-130,201,-153);c.stroke()
  for(const [x,y,angle] of [[91,160,.55],[143,141,-.27],[186,116,.53],[211,85,-.58],[233,49,.7],[240,4,-.8],[242,-43,.74],[231,-85,-.69],[214,-121,.57]]){
   c.save();c.translate(x,y);c.rotate(angle)
   c.beginPath();c.moveTo(0,5)
   c.quadraticCurveTo(0,-4,14,-22);c.lineTo(11,-31);c.quadraticCurveTo(37,-40,43,-54);c.lineTo(45,-39)
   c.quadraticCurveTo(43,-27,52,-22);c.quadraticCurveTo(42,-19,32,-7);c.lineTo(35,0)
   c.quadraticCurveTo(19,7,0,5);c.closePath()
   c.fillStyle=angle>0?'#285d47':'#63815a';c.fill()
   c.strokeStyle='#b5b18a';c.lineWidth=1.5;c.beginPath();c.moveTo(7,1);c.quadraticCurveTo(23,-12,39,-40);c.stroke()
   c.restore()
  }
  for(const [x,y] of [[167,112],[221,3],[195,-101]]){
   for(const [dx,dy,r] of [[0,0,9],[13,-5,7],[7,10,7]]){
    disk(c,x+dx,y+dy,r,'#a34233')
    disk(c,x+dx-2,y+dy-2,r*.31,'#e39169')
   }
  }
  c.restore()
 }
 branches(-1);branches(1)
 c.save();c.translate(426,295);c.strokeStyle='#2d6555';c.lineWidth=5;c.lineCap='round'
 for(let i=0;i<6;i++){
  c.save();c.rotate(i*tau/6)
  c.beginPath();c.moveTo(0,-14);c.lineTo(0,-88)
  c.moveTo(-18,-70);c.lineTo(0,-53);c.lineTo(18,-70)
  c.moveTo(-14,-49);c.lineTo(0,-36);c.lineTo(14,-49);c.stroke()
  c.restore()
 }
 disk(c,0,0,10,'#b5783a');c.restore()
 for(const [x,y,r] of [[426,144,7],[426,437,7],[305,272,5],[547,272,5],[328,374,4],[524,374,4]]){
  c.fillStyle='#b98645';c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.62,y);c.lineTo(x,y+r);c.lineTo(x-r*.62,y);c.closePath();c.fill()
 }
}

// Install after fitRoomKit: the previous heart-box parts still reserve the furniture's indexed slots.
function mountTinBox(a,toys){
 const {T,mesh,texture,rgb,group,renderer}=a,{box,lid}=toys
 const envelope=box.getObjectByName('unfold')
 for(const child of [...box.children])if(child!==lid&&child!==envelope)box.remove(child)
 lid.clear()
 lid.position.set(0,80.5,43)
 // Only the closed shell and its contents travel. The unlocked padlock, key
 // and their contact shadows keep the original stationary tabletop coordinates.
 const pivot=group(box,0,58,167),shell=group(pivot,0,-58,-167)
 pivot.name='冬青信匣 · 旋转中心'
 shell.add(lid,envelope)
 const shadow=toys.boxShadow
 shadow.material=shadow.material.clone()
 shadow.raycast=()=>{}

 function finish(color,specular,shininess,kind,options={}){
  const m=new T.MeshPhongMaterial({color:rgb(color),specular:rgb(specular),shininess,...options})
  m.userData.finish=kind
  return m
 }
 const print=texture(852,644,drawHollyLid).map
 const brushed=texture(512,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h)
  g.addColorStop(0,'#e4c696');g.addColorStop(.48,'#f1d9af');g.addColorStop(1,'#cda470')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let y=0;y<h;y+=2){
   c.fillStyle=y%4?'rgba(255,248,225,.04)':'rgba(125,92,42,.025)'
   c.fillRect(0,y,w,1)
  }
 }).map
 const mats={
  blue:finish(0x163959,0x84a1c3,77,'LACQUER'),
  red:finish(0xcb2038,0xd29681,79,'LACQUER'),
  leaf:finish(0x378878,0x95a9a4,50,'LACQUER'),
  print:finish(0xfff7ea,0x76665c,54,'COMMON',{map:print,emissiveMap:print,emissive:new T.Color(.21,.26,.37)}),
  gold:finish(0xe8af62,0xffefcd,74,'TIN_GOLD'),
  inner:finish(0xfff6ed,0xc6a475,64,'CHAMPAGNE',{map:brushed,side:T.DoubleSide}),
  velvet:finish(0x192e4c,0x213459,8,'VELVET'),
  dark:finish(0x21131a,0x2c1c15,18,'COMMON')
 }
 const lock=group(box),key=group(box),bow=group(lock,-15,19,0),plug=group(lock,0,0,10.1)
 const parents={base:shell,lid,lock,bow,plug,key}
 lock.name='红心挂锁';key.name='镂空金钥匙';bow.name='活动锁梁';plug.name='锁芯'
 for(const row of tinboxMesh){
  const g=new T.BufferGeometry()
  const xyz=new Int16Array(asBytes(row.xyz).buffer)
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(xyz,n=>n/64),3))
  g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(new Uint16Array(asBytes(row.uv).buffer),n=>n/65535),2))
  g.setIndex(new T.BufferAttribute(new Uint16Array(asBytes(row.idx).buffer),1))
  g.computeVertexNormals()
  g.userData.blender=true
  const part=mesh(parents[row.group],g,mats[row.key])
  part.userData.tinShell=row.group==='base'||row.group==='lid'
  part.name=row.name+' · '+row.key
  part.castShadow=true
 }
 // The bare wood in front of the runner is 4 mm below the desk origin, before its .612 scale.
 const wood=-box.position.y-4/box.parent.scale.x
 function contact(w,h){
  const plane=a.flat(box,a.ao.clone(),0,wood+.36,0,w,h)
  plane.material.depthWrite=false;plane.raycast=()=>{}
  return plane
 }
 const padShadow=contact(105,91),keyShadow=contact(145,51)
 const behind=a.face(box,a.ao.clone(),0,42,290,120,88)
 behind.material.depthWrite=false;behind.raycast=()=>{}
 keyShadow.rotation.order='YXZ'
 keyShadow.rotation.y=-.30
 const duration=3.55
 let elapsed=0,leaving=false
 const at=(start,end)=>smooth((elapsed-start)/(end-start))
 function pose(){
  // The key tip shares the plug axis through insertion, rotation and extraction.
  const enter=at(.12,1.03),insert=at(1.03,1.31),turn=at(1.38,1.95)
  const release=at(1.95,2.18),withdraw=at(2.19,2.59)
  const free=at(2.42,2.79),swing=at(2.77,3.12),lay=at(2.78,3.51)
  const park=at(2.62,3.45)
  key.visible=elapsed>.12
  plug.rotation.z=-PI*.5*turn
  key.rotation.set(0,1.14*(1-enter)+1.27*park,plug.rotation.z,'YXZ')
  key.position.set(
   426*(1-enter)**2-26*park+65*Math.sin(PI*at(2.38,3.45)),
   40+74*(1-enter)-9.5*release+17*Math.sin(PI*park)+(wood+6.45-30.5)*park,
   329+83*(1-enter)-18*insert+69*withdraw-42*park)
  // Drop the body first. The shackle remains on its pin until both clear the lid.
  bow.position.y=19+9.5*release
  bow.rotation.z=.56*swing
  lock.position.set(-87*lay,40-9.5*release+36*Math.sin(PI*lay)+(wood+8-30.5)*lay,308+40*free+11*lay)
  lock.rotation.set(-PI*.5*lay,.32*lay,0,'YXZ')
  behind.visible=free<1;behind.material.opacity=.74*(1-free)
  padShadow.visible=lay>0;keyShadow.visible=park>0
  padShadow.position.set(lock.position.x,wood+.36,lock.position.z)
  padShadow.material.opacity=.85*lay
  keyShadow.position.set(key.position.x+50,wood+.36,key.position.z+16)
  keyShadow.material.opacity=.86*park
  renderer.shadowMap.needsUpdate=true
 }
 // Rotate around the viewer's horizontal and vertical axes. Accumulate local
 // quaternions so the underside can pass through the view without a pitch stop.
 const display=new T.Quaternion().setFromEuler(new T.Euler(.52,.12,0,'YXZ'))
 const rotation=display.clone(),axis=new T.Vector3(),spin=new T.Quaternion(),viewQ=new T.Quaternion()
 let lift=0
 function drag(dx,dy){
  if(modal!=='inspectTin')return
  const d=Math.hypot(dx,dy)
  if(!d)return
  box.getWorldQuaternion(viewQ).invert().multiply(a.eye.quaternion)
  axis.set(dy,dx,0).normalize().applyQuaternion(viewQ)
  spin.setFromAxisAngle(axis,d*4.5/Math.max(1,Math.min(innerWidth,innerHeight)))
  rotation.premultiply(spin).normalize()
  renderer.shadowMap.needsUpdate=true
 }
 function inspect(dt){
  const prev=lift
  if(cam!=='box'||!game.unlock)lift=0
  else if(modal==='liftTin')lift=clamp(lift+dt/1.04)
  else if(modal==='lowerTin'||modal==='putTinAway')lift=clamp(lift-dt/.96)
  else if(modal!=='inspectTin')lift=0
  const u=smooth(lift)
  pivot.position.set(10*u,58+282*u,167+285*u)
  // Clear the table before tilting, and level the box before it lands.
  pivot.quaternion.identity().slerp(rotation,smooth((u-.39)/.61))
  shadow.material.opacity=1-.92*u
  if(lift!==prev)renderer.shadowMap.needsUpdate=true
  if(lift){
   const height=Math.max(innerHeight<580?615:525,466/a.eye.aspect)
   // Permit a wider field on a narrow phone so even a diagonal turn stays in frame.
   toys.stationery.frameObject(pivot.getWorldPosition(a.V()),height,.5,innerHeight<580?.405:.445,u,0)
  }
  if(lift===1&&modal==='liftTin')letterHint('inspectTin')
  if(!lift){
   rotation.copy(display)
   if(modal==='lowerTin')boxReady()
   else if(modal==='putTinAway')letterHint('closing')
  }
 }
 pose()
 a.tick.push((_,dt)=>{
  if(lift||modal==='liftTin'||modal==='putTinAway')inspect(dt)
  if(modal!=='unlocking'||cam!=='box'){
   const target=game.unlock?duration:0
   if(elapsed!==target){elapsed=target;pose()}
   leaving=false
   return
  }
  const prev=elapsed
  elapsed=Math.min(duration,elapsed+dt*(leaving?4:1))
  pose()
  if(!leaving){
   if(prev<1.30&&elapsed>=1.30)chime([86],.06,.19)
   if(prev<1.95&&elapsed>=1.95)chime([74,90],.045,.24)
   if(prev<3.43&&elapsed>=3.43)chime([69],.05,.21)
  }
  if(elapsed===duration){
   if(leaving)letterHint('closing')
   else boxReady()
  }
 })
 toys.tin={lock,key,plug,bow,pivot,drag,get lift(){return lift},get elapsed(){return elapsed},finishEarly(){leaving=true}}
}
