// The room is in mm. These meshes use the same pivots and UVs as models/letter.py.
function makeStationery(a,envelope){
 const {T,group,mesh,texture,V,eye,renderer}=a
 const pocket=group(envelope),flap=group(envelope,0,1.53,-55),carrier=group(envelope),card=group(carrier)
 pocket.name='Envelope · pocket';flap.name='Envelope · flap';card.name='Christmas card'
 const groups={pocket,flap,card},materials={}
 let pick=0,elapsed=0,zoomOut=0
 let envYaw=0,envPitch=0,envYawVel=0
 let cardYaw=0,cardPitch=0,cardYawVel=0,cardFlip=null
 let dragging=false
 // Canvas textures work with both the GPU and the room's software rasteriser.
 const ready=Promise.all(Object.entries(letterPrints).map(async ([key,url])=>{
  const img=new Image();img.src=url
  const mat=materials[key]=texture(1,1,()=>{})
  mat.side=T.FrontSide;mat.transparent=false;mat.emissiveMap=mat.map
  mat.emissive.setRGB(.25,.29,.34)
  if(key==='rose'){
   mat.emissive.setRGB(.20,.34,.54)
   materials[key]=new T.MeshPhongMaterial({map:mat.map,emissiveMap:mat.map,emissive:mat.emissive,
    specular:0x887662,shininess:29,bumpMap:mat.map,bumpScale:.028})
   mat.dispose()
  }
  await img.decode()
  const canvas=mat.map.image
  canvas.width=img.width;canvas.height=img.height
  canvas.getContext('2d').drawImage(img,0,0)
  mat.map.needsUpdate=true
 }))
 for(const [key,c] of Object.entries({edge:0x946d52,ivory:0xefdbbb,pearl:0xdbc9a5,crease:0x865536})){
  materials[key]=new T.MeshPhongMaterial({color:a.rgb(c),shininess:key==='pearl'?31:6})
 }
 for(const row of letterMesh){
  const geo=new T.BufferGeometry(),xyz=new Int16Array(asBytes(row.xyz).buffer)
  const pos=Float32Array.from(xyz,n=>n/256)
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.BufferAttribute(Float32Array.from(new Uint16Array(asBytes(row.uv).buffer),n=>n/65535),2))
  geo.setIndex(new T.BufferAttribute(new Uint16Array(asBytes(row.idx).buffer),1))
  geo.computeVertexNormals()
  const part=mesh(groups[row.group],geo,materials[row.key])
  part.name=row.name+' · '+row.key
  part.userData.print=row.key
  part.castShadow=true
 }
 // Thin paper casts a soft contact shade even with the room shadow map at mobile resolution.
 function contact(parent,y,z,w,h,draw){
  const mat=texture(640,448,draw,false)
  mat.depthWrite=false;mat.side=T.FrontSide
  const plane=a.flat(parent,mat,0,y,z,w,h)
  plane.name='Paper contact';plane.raycast=()=>{}
  return mat
 }
 const ground=contact(envelope,-.92,0,188,132,(c,w,h)=>{
  c.shadowColor='#321006';c.shadowBlur=21;c.shadowOffsetY=7
  c.fillStyle='#39160b';c.fillRect(54,37,w-108,h-74)
 })
 const fold=contact(envelope,1.14,0,156,110,(c,w,h)=>{
  c.shadowColor='#3c160d';c.shadowOffsetY=6;c.shadowBlur=7
  c.fillStyle='#643f29';c.beginPath();c.moveTo(3,0);c.lineTo(10,57)
  c.lineTo(282,235);c.quadraticCurveTo(320,261,358,235)
  c.lineTo(630,57);c.lineTo(w-3,0);c.fill()
  c.beginPath();c.ellipse(320,226,63,73,0,0,tau);c.fill()
 })
 contact(flap,.19,55.4,42,46,(c,w,h)=>{
  c.shadowColor='#512a16ac';c.shadowBlur=26;c.shadowOffsetY=12
  c.fillStyle='#512a1677';c.beginPath();c.ellipse(w/2,h/2,233,173,0,0,tau);c.fill()
 })
 const wrapPi=ang=>((ang+PI)%tau+tau)%tau-PI
 function approachZero(ang,dt,gain=2.7,minRate=1.15){
  const d=wrapPi(ang),mag=Math.abs(d)
  const step=Math.min(mag,Math.max(minRate,mag*gain)*dt)
  return mag<=step?0:d-Math.sign(d)*step
 }
 // An off-axis crop of the existing room camera. No second scene or change to the table restore pose.
 const scale=envelope.getWorldScale(V()).x
 function focus(point,height,cx,cy,weight,minZoom=1){
  if(!weight)return
  const p=point.clone().applyMatrix4(eye.matrixWorldInverse)
  const matrix=eye.projectionMatrix,m=matrix.elements
  const z=lerp(1,Math.max(minZoom,-2*p.z/(scale*height*m[5])),weight)
  p.applyMatrix4(matrix)
  m[0]*=z;m[5]*=z
  m[8]+=p.x*z-lerp(p.x,cx*2-1,weight)
  m[9]+=p.y*z-lerp(p.y,1-cy*2,weight)
  eye.projectionMatrixInverse.copy(matrix).invert()
 }
 function dragEnvelope(dx,dy){
  if(modal!=='inspectEnv')return
  dragging=true
  const unit=Math.min(innerWidth,innerHeight)||600
  const dYaw=dx*3.3/unit,dPitch=dy*2.1/unit
  envYaw+=dYaw
  envPitch=clamp(envPitch+dPitch,-.42,.42)
  envYawVel=clamp(dYaw*18,-5,5)
 }
 function dragCard(dx,dy){
  if(modal!=='private')return
  dragging=true;cardFlip=null
  const unit=Math.min(innerWidth,innerHeight)||600
  const dYaw=dx*3.3/unit,dPitch=dy*2.0/unit
  cardYaw+=dYaw
  cardPitch=clamp(cardPitch+dPitch,-.36,.36)
  cardYawVel=clamp(dYaw*18,-5,5)
 }
 function endDrag(){dragging=false}
 function turnCard(){
  if(modal!=='private')return false
  dragging=false;cardYawVel=0
  const start=wrapPi(cardYaw)
  const toBack=Math.cos(start)>=0
  const target=toBack?PI:0
  cardYaw=start
  cardFlip={fromYaw:start,toYaw:target,fromPitch:cardPitch,p:0}
  return toBack
 }
 function beginClose(){
  dragging=false;envYawVel=0;cardYawVel=0;cardFlip=null
 }
 function resetImmediate(){
  pick=0;elapsed=0;envYaw=0;envPitch=0;envYawVel=0
  cardYaw=0;cardPitch=0;cardYawVel=0;cardFlip=null;dragging=false
 }
 function step(t,dt,active,lidProgress){
  envelope.visible=lidProgress>0
  zoomOut=cam==='box'?1:clamp(zoomOut-dt*.83)
  let moving=false
  if(active){
   if(modal==='pickup'){
    if(lidProgress>=.85){
     pick=Math.min(1,pick+dt*.60)
     moving=true
     if(pick>=1)letterHint('inspectEnv')
    }
   }else if(modal==='inspectEnv'){
    if(!dragging){
     if(Math.abs(envYawVel)>.005){
      envYaw+=envYawVel*dt
      envYawVel*=Math.exp(-dt*5.6)
      moving=true
     }else envYawVel=0
     if(Math.abs(envPitch)>.002){
      envPitch*=Math.exp(-dt*2.4)
      if(Math.abs(envPitch)<.002)envPitch=0
      moving=true
     }
    }else moving=true
   }else if(modal==='unsealing'){
    // 1) Gently orient the envelope back to front-up before opening the wax seal.
    if(Math.abs(wrapPi(envYaw))>.004||Math.abs(envPitch)>.004){
     envYaw=approachZero(envYaw,dt,2.9,1.25)
     envPitch=approachZero(envPitch,dt,3.2,1.1)
     moving=true
    }else{
     envYaw=0;envPitch=0
     if(pick>0){pick=Math.max(0,pick-dt*1.05);moving=true}
     if(lidProgress>=.85){
      elapsed=Math.min(1.8,elapsed+dt*.44)
      moving=true
      if(elapsed>=1.8){pick=0;letterHint('private')}
     }
    }
   }else if(modal==='private'){
    if(cardFlip){
     cardFlip.p=Math.min(1,cardFlip.p+dt*.74)
     const u=smooth(cardFlip.p)
     cardYaw=lerp(cardFlip.fromYaw,cardFlip.toYaw,u)
     cardPitch=lerp(cardFlip.fromPitch,0,u)
     moving=true
     if(cardFlip.p>=1){cardYaw=cardFlip.toYaw;cardPitch=0;cardFlip=null}
    }else if(!dragging){
     if(Math.abs(cardYawVel)>.005){
      cardYaw+=cardYawVel*dt
      cardYawVel*=Math.exp(-dt*5.6)
      moving=true
     }else cardYawVel=0
     if(Math.abs(cardPitch)>.002){
      cardPitch*=Math.exp(-dt*2.4)
      if(Math.abs(cardPitch)<.002)cardPitch=0
      moving=true
     }
    }else moving=true
   }
  }else{
   // Physical put-away order:
   // 1) Align card face-up -> 2) slide card into pocket -> 3) fold flap shut -> 4) lay envelope flat in box.
   cardFlip=null;envYawVel=0;cardYawVel=0;dragging=false
   if(elapsed>0){
    if(Math.abs(wrapPi(cardYaw))>.004||Math.abs(cardPitch)>.004){
     cardYaw=approachZero(cardYaw,dt,2.7,1.2)
     cardPitch=approachZero(cardPitch,dt,3.0,1.0)
     moving=true
    }else{
     cardYaw=0;cardPitch=0
     if(pick>0){pick=Math.max(0,pick-dt*.9);moving=true}
     elapsed=Math.max(0,elapsed-dt*.46)
     moving=true
    }
   }else{
    cardYaw=0;cardPitch=0
    if(Math.abs(wrapPi(envYaw))>.004||Math.abs(envPitch)>.004){
     envYaw=approachZero(envYaw,dt,2.7,1.2)
     envPitch=approachZero(envPitch,dt,3.0,1.0)
     moving=true
    }else{
     envYaw=0;envPitch=0
     if(pick>0){pick=Math.max(0,pick-dt*.68);moving=true}
    }
   }
  }
  const lift=smooth(elapsed/.40),r=smooth((elapsed-.40)/.52)
  const pickLift=smooth(pick/.55),pickTilt=smooth((pick-.15)/.85)
  envelope.position.y=lerp(lerp(58.45,118,lift),186,pickLift)
  envelope.position.z=lerp(167,212,lift)
  envelope.rotation.set(lerp(lift*.42,.56,pickTilt)+envPitch,0,-envYaw,'XYZ')
  // Unfold the flap past 180° onto the back-wall plane before the card leaves the pocket,
  // so the emerging/returning card glides cleanly ON TOP OF (in front of) the opened flap.
  const flapBack=smooth((r-.34)/.32),flapDrop=smooth((r-.54)/.38)
  flap.rotation.x=-3.22*r
  flap.position.y=lerp(1.53,-.74,flapDrop)
  flap.position.z=lerp(-55,-55.34,flapBack)
  ground.opacity=.57*(1-lift)*(1-pickLift)
  fold.opacity=.64*(1-smooth(r*5))
  // Pull straight through the mouth. Only after the flap is fully flat behind the card can the card slide out.
  const pull=smooth((elapsed-.94)/.38),up=smooth((elapsed-1.32)/.26)
  const present=smooth((elapsed-1.48)/.32),upright=smooth((elapsed-1.38)/.38)
  carrier.position.set(0,144*up,-167*pull+205*present)
  carrier.rotation.set(.61*upright,PI*.5*(1-upright),0,'XYZ')
  card.rotation.set(cardPitch,0,-cardYaw,'XYZ')
  const small=innerWidth<=innerHeight
  if(lidProgress&&zoomOut){
   const envView=smooth(pick),reveal=smooth((elapsed-1.37)/.43)
   const boxPt=envelope.parent.localToWorld(V(0,58,167))
   const envPt=envelope.localToWorld(V())
   const cardPt=carrier.localToWorld(V())
   const envH=Math.max(innerHeight<580?196:172,184/eye.aspect)
   const cardH=Math.max(innerHeight<580?210:186,125/eye.aspect)
   const pt=boxPt.clone().lerp(envPt,envView).lerp(cardPt,reveal)
   const h=lerp(lerp(1120,envH,envView),cardH,reveal)
   const cy=lerp(lerp(small?.54:.53,innerHeight<580?.44:.455,envView),innerHeight<580?.42:.45,reveal)
   focus(pt,h,.5,cy,smooth(lidProgress)*smooth(zoomOut))
  }
  if(moving||(lidProgress>0&&lidProgress<1))renderer.shadowMap.needsUpdate=true
 }
 const canCloseLid=()=>elapsed===0&&pick===0&&Math.abs(wrapPi(envYaw))<.004&&Math.abs(envPitch)<.004&&Math.abs(wrapPi(cardYaw))<.004&&Math.abs(cardPitch)<.004
 return {step,flap,card,carrier,pocket,ready,turnCard,dragEnvelope,dragCard,endDrag,beginClose,resetImmediate,frameObject:focus,
  get pick(){return pick},get elapsed(){return elapsed},
  get envYaw(){return envYaw},get envPitch(){return envPitch},
  get cardYaw(){return cardYaw},get cardPitch(){return cardPitch},
  get flip(){return (1-Math.cos(cardYaw))*.5},
  get canCloseLid(){return canCloseLid()}}
}
