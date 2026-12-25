const ornamentOrder=['bauble','mochi']
let ornamentApi=null

function toggleOrnaments(){
 C.ornament=ornamentOrder[(ornamentOrder.indexOf(C.ornament)+1)%ornamentOrder.length]
 world.motion('star')
 ornamentApi?.onModeChange?.()
 const [msg,notes]={
  bauble:['换回圣诞彩球与照片',[88,83,79,72]],
  mochi:['换上奶娃挂件',[72,76,79,83,88,91]]
 }[C.ornament]
 chime(notes,.105)
 toast(msg,2100)
 syncHUD()
 if(editing)studio.save()
}

// The two MochiTree WebPs have blank eyes. Paint the pupils once at source
// resolution and share the two lit materials across the entire tree so they
// respond naturally to the room and tree lights instead of snapping color.
function mochiMaterial({T,texture,rgb},src,turn){
 const tex=texture(450,460,()=>{},false).map
 const m=new T.MeshPhongMaterial({
  map:tex,
  side:T.DoubleSide,
  transparent:true,
  alphaTest:.32,
  color:rgb(0xfff5e8),
  specular:rgb(0x281c12),
  shininess:16
 })
 m.userData.finish='MOCHI'
 const im=new Image()
 im.onload=()=>{
  const c=tex.image.getContext('2d')
  c.drawImage(im,0,0)
  for(const x of turn?[200,264]:[193,261]){
   disk(c,x,61,10.5,'#22170f')
   disk(c,x-3,58,3.4,'#fff9d9')
  }
  const x=turn?239:227
  c.fillStyle='#74321e';c.beginPath();c.moveTo(x-18,89)
  c.quadraticCurveTo(x,91,x+18,89);c.quadraticCurveTo(x,106,x-18,89);c.fill()
  tex.needsUpdate=true
 }
 im.src=src
 return m
}

// Mount after Blender mesh binding and before static batching. Only these
// slots need to move. Their original tree coordinates stay intact on restore.
function mountOrnaments(a,{tree,baubles,photos}){
 const {T,rgb,group,mesh,face,cyl,gold,tick,texture,place}=a
 const materials=mochiImages.map((src,i)=>mochiMaterial(a,src,i))
 const loop=new T.TorusGeometry(10,2.8,6,20)
 const sparkle=texture(128,128,c=>{
  glow(c,64,64,63,'#ffffff');flare(c,64,64,52)
 },false).map
 const ringMap=texture(128,128,c=>{
  c.strokeStyle='#fff7d6';c.lineWidth=6
  c.beginPath();c.arc(64,64,46,0,tau);c.stroke()
  glow(c,64,64,62,'#ffe49e',.45)
 },false).map
 const moteMap=texture(64,64,c=>{
  glow(c,32,32,31,'#ffe9a6');flare(c,32,32,20)
 },false).map
 const colWarm=rgb(0xffbe55),colMochi=rgb(0xffcc70)
 const treeRadius=yy=>76+(2365-yy)*.359

 function makeSlot({key,original,cy,phi,h,side,photoSlot,photoIndex}){
  const r=h*.39
  const canopy=treeRadius(cy)
  const radial=canopy+66+h*.17
  const ox=Math.sin(phi)*radial,oz=Math.cos(phi)*radial
  // Mochi is a flat card; place its plane just outside outer needle tips so needles never poke through.
  const mochiRadial=canopy+94+h*.17
  const fx=Math.sin(phi)*mochiRadial,fz=Math.cos(phi)*mochiRadial
  const mochiY=cy+h*.51
  const mochi=group(tree,fx,mochiY,fz)
  mochi.name='mochi-'+key
  const mochiSwing=group(mochi,0,0,0)
  const mochiBaseYaw=Math.atan2(962-fx,5390-fz)
  mochiSwing.rotation.y=mochiBaseYaw
  mesh(mochiSwing,loop,gold)
  const charm=face(mochiSwing,materials[Math.abs(side)],0,-h*.51,0,h*450/460,h)
  if(side<0)charm.scale.x=-1
  const hookY=Math.max(26,h*.14)
  cyl(mochi,gold,0,hookY*.5,0,1.45,hookY,1.45,6)
  const branchIn=Math.max(30,mochiRadial-treeRadius(mochiY+hookY))
  const bough=group(mochi,0,hookY,0)
  bough.rotation.y=phi
  const stemLen=Math.max(92,branchIn+68)
  const stem=cyl(bough,0x1d3b24,0,stemLen*.09,-stemLen*.48,4.4,stemLen,8,6)
  stem.rotation.x=PI/2-.18
  for(let k=0;k<3;k++){
   const f=k/2.5,tz=-14-f*Math.min(stemLen*.75,110),ty=f*14
   const tuft=cyl(bough,k%2?0x183c24:0x274d2c,0,ty,tz,6+k*2,40+k*5,18+k*3,7)
   tuft.rotation.x=PI/2-.18
  }
  const sparkMat=new T.SpriteMaterial({map:sparkle,color:colWarm.clone(),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:1})
  const spark=place(tree,new T.Sprite(sparkMat),ox,cy,oz+r+24)
  spark.visible=false
  const ringMat=new T.SpriteMaterial({map:ringMap,color:colWarm.clone(),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0})
  const haloRing=place(tree,new T.Sprite(ringMat),ox,cy,oz+r+20)
  haloRing.visible=false
  const choices=original?{bauble:original,mochi}:{mochi}
  return {
   key,choices,mochiSwing,mochiBaseYaw,spark,sparkMat,haloRing,ringMat,
   photoSlot,photoIndex,delay:0,phase:(typeof key==='number'?key:100+photoIndex)*2.4,
   shown:'none',from:'none',to:'none',startScale:1,curScale:1,
   animStart:-100,animDur:.46,flipDir:1,settleAt:-100
  }
 }

 // Original ball or photo, angle around the trunk, centre height, size and facing.
 // The mounts share a clearance envelope around the remaining balls and bows.
 const layout=[
  [89,0.0201,2193,174,0],
  [92,0.6648,2165,125,-1],
  [86,-0.4074,2091,116,1],
  [79,0.873,1888,168,-1],
  [73,-0.3245,1785,146,1],
  [74,1.25,1792,111,-1],
  [68,0.0115,1709,122,0],
  [71,0.773,1670,164,0],
  [58,0.9216,1538,133,-1],
  [57,-0.5153,1382,167,0],
  [53,1.1672,1413,194,-1],
  [47,-0.1521,1378,130,1],
  [55,0.1679,1361,196,1],
  [50,0.5233,1247,127,-1],
  [44,-0.7658,1101,130,1],
  [40,1.12,1087,148,-1],
  [37,0.6635,1101,216,0],
  [39,-0.3923,1033,183,1],
  [34,-0.182,809,194,-1],
  [29,0.3159,870,141,-1],
  [23,-0.0578,657,148,1],
  [13,-0.2251,551,218,0],
  [5,-0.4722,488,152,0],
  [8,0.1753,527,222,-1],
  ["p0",-0.9107,1831,133,-1],
  ["p1",0.4642,1759,145,1],
  ["p2",-0.6126,1683,144,-1],
  ["p3",0.0209,1536,161,0],
  ["p4",0.6643,1396,163,1],
  ["p5",-0.7153,1246,165,-1],
  ["p6",-0.2104,1189,173,0],
  ["p7",0.1996,1008,173,0],
  ["p8",-0.8021,860,172,-1],
  ["p9",-0.1014,965,174,0]
 ]
 const slots=layout.map(([key,phi,cy,h,side],i)=>{
  const photoSlot=typeof key==='string',photoIndex=photoSlot?Number(key.slice(1)):-1
  let original=null
  if(!photoSlot){
   const {body,cap}=baubles[key],{x,y,z}=body.position
   original=group(tree,x,y,z)
   original.name='bauble-'+key
   original.add(body,cap)
   body.position.set(0,0,0);cap.position.set(0,cap.position.y-y,0)
  }
  const slot=makeSlot({key,original,cy,phi,h,side,photoSlot,photoIndex})
  slot.delay=photoSlot?.22+photoIndex*.045:i/23*.56
  return slot
 })

 function slotGoal(s,mode){
  if(mode==='mochi')return 'mochi'
  return s.photoSlot?'none':'bauble'
 }

 // Initialize ornament visibility immediately for the loaded config without initial pop.
 for(const s of slots){
  const g=slotGoal(s,C.ornament)
  s.shown=s.from=s.to=g
  s.curScale=s.startScale=g==='none'?0:1
  for(const [k,obj] of Object.entries(s.choices)){
   obj.visible=k===g
   obj.scale.setScalar(k===g?1:.001)
  }
 }

 // Prepare photo animation state & stardust trails for hiding/returning photos.
 const photoStates=photos.map(({p},i)=>{
  const basePos=p.position.clone()
  const baseRot=p.rotation.clone()
  const sparkMat=new T.SpriteMaterial({map:sparkle,color:colWarm.clone(),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0})
  const spark=place(tree,new T.Sprite(sparkMat),basePos.x,basePos.y,basePos.z+22)
  spark.visible=false
  const motes=Array.from({length:3},(_,j)=>{
   const mMat=new T.SpriteMaterial({map:moteMap,color:rgb(j===1?0xfff1c4:0xffc966),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0})
   const sp=place(tree,new T.Sprite(mMat),basePos.x,basePos.y,basePos.z+20)
   sp.visible=false
   return {sp,mat:mMat,ang:j*tau/3+i*.9,rad:38+j*18,lift:75+j*28}
  })
  const initVis=C.photoOn&&C.ornament!=='mochi'?1:0
  p.visible=initVis>.5
  return {
   p,i,basePos,baseRot,spark,sparkMat,motes,
   swirlDir:i%2?1:-1,
   vis:initVis,fromVis:initVis,toVis:initVis,
   animStart:-100,animDur:.62,settleAt:-100
  }
 })

 const still=matchMedia('(prefers-reduced-motion: reduce)')
 let lastMode=C.ornament,lastPhotoGoal=C.photoOn&&C.ornament!=='mochi'?1:0

 function triggerSlots(now){
  const mode=C.ornament
  for(const s of slots){
   const g=slotGoal(s,mode)
   if(g===s.to){
    if(g!=='none'&&s.shown===g)s.settleAt=now+s.delay*.45
    continue
   }
   if(s.shown==='none'&&g==='none'){
    s.from=s.to='none'
    s.curScale=s.startScale=0
    s.animStart=-100
    s.spark.visible=false
    s.haloRing.visible=false
    continue
   }
   s.from=s.shown
   s.to=g
   s.startScale=s.shown==='none'?0:s.curScale
   s.flipDir=g==='mochi'?1:-1
   if(s.photoSlot&&g!=='none'){
    // Bloom out right as the corresponding photo dissolves into stardust.
    s.animStart=now+.26+s.photoIndex*.042
    s.animDur=.54
   }else if(s.photoSlot&&g==='none'){
    // Tuck away swiftly so the returning photo has clear space to unfold.
    s.animStart=now+s.photoIndex*.03
    s.animDur=.34
   }else{
    s.animStart=now+s.delay
    s.animDur=.46
   }
   s.settleAt=s.animStart+s.animDur*(s.from==='none'?0:.44)
  }
  lastMode=mode
 }

 function triggerPhotos(now,instant=false){
  const goal=C.photoOn&&C.ornament!=='mochi'?1:0
  if(goal===lastPhotoGoal&&!instant)return
  lastPhotoGoal=goal
  for(const ph of photoStates){
   if(instant||still.matches){
    ph.vis=ph.fromVis=ph.toVis=goal
    ph.animStart=-100
    ph.p.visible=goal>.5
    ph.p.position.copy(ph.basePos)
    ph.p.rotation.copy(ph.baseRot)
    ph.p.scale.setScalar(1)
    ph.spark.visible=false
    for(const m of ph.motes)m.sp.visible=false
    continue
   }
   ph.fromVis=ph.vis
   ph.toVis=goal
   if(goal===0){
    // Cascade top-to-bottom flutter into stardust.
    ph.animStart=now+ph.i*.042
    ph.animDur=.62
   }else{
    // Wait briefly for photo-spot ornaments to tuck away, then bloom back in.
    ph.animStart=now+.20+ph.i*.042
    ph.animDur=.68
    ph.settleAt=ph.animStart+.32
   }
  }
 }

 ornamentApi={
  onModeChange(){const now=time();triggerSlots(now);triggerPhotos(now,false)},
  syncPhotos(){triggerPhotos(time(),false)}
 }

 tick.push(t=>{
  if(lastMode!==C.ornament){
   triggerSlots(t)
   triggerPhotos(t,false)
  }
  const photoGoal=C.photoOn&&C.ornament!=='mochi'?1:0
  if(photoGoal!==lastPhotoGoal)triggerPhotos(t,false)

  // 1. Update all 34 ornament slots.
  for(const s of slots){
   const {choices,mochiSwing,mochiBaseYaw,spark,sparkMat,haloRing,ringMat,phase}=s
   const rawU=still.matches?1:(t-s.animStart)/s.animDur
   const u=clamp(rawU)
   const changing=s.from!==s.to
   let next=s.to,size=s.to==='none'?0:1,spinYaw=0,kickZ=0

   if(changing){
    if(s.from==='none'){
     // Emerging from empty photo space (bloom + graceful counter-twirl).
     next=u>0?s.to:'none'
     const e=smooth(u)
     const bounce=u>0?e+.15*Math.sin(PI*u*1.35)*(1-u):0
     size=u<=0?0:bounce
     spinYaw=-s.flipDir*PI*.88*Math.pow(1-u,2.2)
     kickZ=s.flipDir*.18*Math.sin(PI*u)*(1-u)
     spark.visible=u>0&&u<.95
     if(spark.visible){
      sparkMat.color.copy(colMochi)
      spark.scale.setScalar(195*Math.sin(PI*clamp(u/.95))**2.4)
     }
     haloRing.visible=u>.05&&u<.92
     if(haloRing.visible){
      const ru=(u-.05)/.87
      ringMat.color.copy(colMochi)
      ringMat.opacity=(1-ru)*.75*Math.sin(PI*ru)
      haloRing.scale.setScalar(70+175*smooth(ru))
     }
    }else if(s.to==='none'){
     // Tucking away swiftly into stardust before photo returns.
     next=u<1?s.from:'none'
     const e=smooth(u)
     size=s.startScale*(1-e)
     spinYaw=s.flipDir*PI*1.05*u*u
     spark.visible=u>.1&&u<1
     if(spark.visible){
      sparkMat.color.copy(colWarm)
      spark.scale.setScalar(155*Math.sin(PI*clamp((u-.1)/.9))**2.2)
     }
     haloRing.visible=false
    }else{
     // Full swap between bauble and mochi charm.
     const swap=.42
     next=u<swap?s.from:s.to
     const targetCol=s.to==='mochi'?colMochi:colWarm
     if(u<swap){
      const p=u/swap
      size=s.startScale*(1-smooth(p))
      spinYaw=s.flipDir*PI*.65*p*p
     }else{
      const v=(u-swap)/(1-swap)
      size=smooth(v)+.16*Math.sin(PI*v)
      spinYaw=-s.flipDir*PI*.55*Math.pow(1-v,2)
     }
     spark.visible=u>0&&u<1
     if(spark.visible){
      sparkMat.color.copy(targetCol)
      const peak=Math.exp(-(((u-swap)/.22)**2))
      spark.scale.setScalar(182*Math.max(Math.sin(PI*u)**3,peak*.92))
     }
     haloRing.visible=s.to!=='bauble'&&u>.24&&u<.96
     if(haloRing.visible){
      const ru=(u-.24)/.72
      ringMat.color.copy(targetCol)
      ringMat.opacity=(1-ru)*.82*Math.sin(PI*ru)
      haloRing.scale.setScalar(65+185*smooth(ru))
     }
    }
    if(u>=1){
     s.from=s.to
     s.startScale=s.to==='none'?0:1
    }
   }else{
    spark.visible=false
    haloRing.visible=false
    next=s.to
    size=s.to==='none'?0:1
   }

   if(s.shown!==next){
    if(s.shown!=='none'&&choices[s.shown])choices[s.shown].visible=false
    s.shown=next
   }
   s.curScale=size
   if(next==='none')continue
   const obj=choices[next]
   obj.visible=size>.001
   obj.scale.setScalar(Math.max(.001,size))
   if(next==='bauble')continue

   const swing=Math.max(0,t-s.settleAt)
   const damp=swing<3.2?Math.sin(swing*11.5)*Math.exp(-3.5*swing):0
   const sway=still.matches?0:clamp(.042*Math.sin(t*1.8+phase)+.14*s.flipDir*damp+kickZ,-.16,.16)
   mochiSwing.rotation.set(0,mochiBaseYaw+spinYaw,sway)
  }

  // 2. Update hanging photographs (starlight flutter-away hide & bloom return).
  for(const ph of photoStates){
   const {p,basePos,baseRot,spark,sparkMat,motes,swirlDir}=ph
   const rawU=still.matches?1:(t-ph.animStart)/ph.animDur
   const active=ph.fromVis!==ph.toVis
   if(!active){
    // Allow brief lingering stardust motes & return pendulum settle after animation finishes.
    if(ph.toVis===0&&rawU<1.48&&rawU>0){
     const tail=clamp((rawU-.38)/1.08)
     spark.visible=rawU<1.12
     if(spark.visible)spark.scale.setScalar(210*Math.sin(PI*clamp((rawU-.32)/.8))**2)
     for(const m of motes){
      m.sp.visible=tail>0&&tail<1
      if(m.sp.visible){
       const a=m.ang+swirlDir*tail*2.2
       m.sp.position.set(basePos.x+Math.cos(a)*m.rad*tail,basePos.y+m.lift*smooth(tail),basePos.z+20+Math.sin(a)*28*tail)
       m.sp.scale.setScalar(46*(1-tail)*Math.sin(PI*tail))
       m.mat.opacity=(1-tail)*.95
      }
     }
    }else{
     spark.visible=false
     for(const m of motes)m.sp.visible=false
     if(ph.toVis===1){
      const settle=Math.max(0,t-ph.settleAt)
      if(!still.matches&&settle>0&&settle<2.1){
       p.rotation.z=baseRot.z+swirlDir*.13*Math.sin(settle*10.5)*Math.exp(-3.8*settle)
      }else{
       p.rotation.z=baseRot.z
      }
     }
    }
    continue
   }

   const u=clamp(rawU)
   if(ph.toVis===0){
    // Hiding: gentle breeze lift -> spiral pirouette & shrink into golden stardust.
    if(u<=0){
     ph.vis=ph.fromVis
     continue
    }
    if(u<.22){
     const k=smooth(u/.22)
     const sc=ph.fromVis*(1+.07*k)
     ph.vis=ph.fromVis
     p.visible=true
     p.scale.setScalar(Math.max(.001,sc))
     p.position.set(basePos.x,basePos.y+10*k,basePos.z+24*k)
     p.rotation.set(baseRot.x+.16*k,baseRot.y+swirlDir*.12*k,baseRot.z+swirlDir*.08*k)
     spark.visible=false
     for(const m of motes)m.sp.visible=false
    }else{
     const q=(u-.22)/.78,e=smooth(q)
     const sc=ph.fromVis*1.07*Math.pow(1-e,1.35)
     ph.vis=sc
     p.visible=sc>.004
     p.scale.setScalar(Math.max(.001,sc))
     p.position.set(
      basePos.x+swirlDir*24*Math.sin(PI*q),
      basePos.y+10*(1-e)+72*e,
      basePos.z+24*(1-e)-52*e
     )
     p.rotation.set(
      baseRot.x+.16*(1-e)-.42*e,
      baseRot.y+swirlDir*(.12+1.38*PI*q*q),
      baseRot.z+swirlDir*(.08+.32*e)
     )
     const spU=clamp((u-.32)/.8)
     spark.visible=spU>0&&spU<1
     if(spark.visible){
      sparkMat.color.copy(colWarm)
      spark.scale.setScalar(210*Math.sin(PI*spU)**2)
     }
     const tail=clamp((u-.38)/1.08)
     for(const m of motes){
      m.sp.visible=tail>0&&tail<1
      if(m.sp.visible){
       const a=m.ang+swirlDir*tail*2.2
       m.sp.position.set(basePos.x+Math.cos(a)*m.rad*tail,basePos.y+m.lift*smooth(tail),basePos.z+20+Math.sin(a)*28*tail)
       m.sp.scale.setScalar(46*(1-tail)*Math.sin(PI*tail))
       m.mat.opacity=(1-tail)*.95
      }
     }
    }
    if(u>=1){
     ph.vis=ph.fromVis=0
     p.visible=false
     p.position.copy(basePos);p.rotation.copy(baseRot);p.scale.setScalar(1)
    }
   }else{
    // Returning: emerge from stardust with graceful untwirl and spring bloom.
    if(u<=0){
     ph.vis=ph.fromVis
     p.visible=ph.fromVis>.004
     continue
    }
    const s=smooth(u)
    const sc=lerp(ph.fromVis,1,s)+.10*Math.sin(PI*u)*s
    ph.vis=clamp(sc)
    p.visible=sc>.004
    p.scale.setScalar(Math.max(.001,sc))
    p.position.set(
     basePos.x-swirlDir*18*(1-s),
     basePos.y+56*(1-s),
     basePos.z-34*(1-s)
    )
    const settle=Math.max(0,t-ph.settleAt)
    const rock=settle>0?swirlDir*.13*Math.sin(settle*10.5)*Math.exp(-3.8*settle):0
    p.rotation.set(
     baseRot.x-.28*(1-s),
     baseRot.y-swirlDir*.92*PI*Math.pow(1-s,1.85),
     baseRot.z-swirlDir*.22*(1-s)+rock
    )
    spark.visible=u>0&&u<.72
    if(spark.visible){
     sparkMat.color.copy(colWarm)
     spark.scale.setScalar(185*Math.sin(PI*clamp(u/.72))**2.2)
    }
    for(const m of motes)m.sp.visible=false
    if(u>=1){
     ph.vis=ph.fromVis=1
     p.visible=true
     p.position.copy(basePos);p.rotation.set(baseRot.x,baseRot.y,baseRot.z+rock);p.scale.setScalar(1)
    }
   }
  }
 })
}
