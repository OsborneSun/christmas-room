const ornamentOrder=['bauble','mix']
const MIX_TOTAL=34
let ornamentApi=null,mixChimeAt=0

function mixCount(val=C.ornamentMix){
 const pct=Number.isFinite(val)?clamp(val,0,100):50
 return clamp(Math.round(pct/100*MIX_TOTAL),0,MIX_TOTAL)
}
function mixPercent(count){
 return Math.round(clamp(count,0,MIX_TOTAL)/MIX_TOTAL*100)
}
function mixControl(){
 if(!mixPanel||C.ornament!=='mix')return ''
 return `<div class="mixbar"><input type="range" id="ornamentMix" min="0" max="${MIX_TOTAL}" step="1" value="${mixCount()}" aria-label="调整霜星挂饰与青蛙的比例"></div>`
}
function setOrnamentMix(count,{silent=false,saveNow=false}={}){
 const prev=mixCount()
 const next=clamp(Math.round(count),0,MIX_TOTAL)
 C.ornamentMix=mixPercent(next)
 const slider=$('ornamentMix')
 if(slider&&+slider.value!==next)slider.value=String(next)
 if(next!==prev){
  ornamentApi?.onMixChange()
  if(!silent&&ctx&&!muted){
   const now=time()
   if(now-mixChimeAt>.07){
    mixChimeAt=now
    const scale=[69,72,74,76,79,81,84,86,88,91]
    const idx=clamp(Math.floor(next/MIX_TOTAL*(scale.length-1)),0,scale.length-1)
    ding(scale[idx],ctx.currentTime,.42,fxGain,.052)
   }
  }
 }
 if(saveNow&&editing)studio.save()
}
function toggleOrnaments(){
 C.ornament=ornamentOrder[(ornamentOrder.indexOf(C.ornament)+1)%ornamentOrder.length]
 mixPanel=C.ornament==='mix'
 if(mixPanel)menu=''
 world.motion('star')
 ornamentApi?.onModeChange?.()
 const [msg,notes]={
  bauble:['换回圣诞彩球与照片',[88,83,79,72]],
  mix:['尝试左右拖动滑块',[72,76,79,83,88,91]]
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
 const {T,V,rgb,group,mesh,face,cyl,gold,tick,texture,place}=a
 const buildStar=makeFrostStar(a)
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
 const colWarm=rgb(0xffbe55),colMochi=rgb(0xffcc70),colFrost=rgb(0x9eeeff)
 const treeRadius=yy=>76+(2365-yy)*.359

 function makeSlot({key,original,cy,phi,h,side,mixOnly,photoIndex}){
  const r=h*.39
  const canopy=treeRadius(cy)
  const radial=canopy+66+h*.17
  const ox=Math.sin(phi)*radial,oz=Math.cos(phi)*radial
  const yaw=Math.atan2(962-ox,5390-oz)
  // Mochi is a flat card; place its plane just outside outer needle tips so needles never poke through.
  const frogRadial=canopy+94+h*.17
  const fx=Math.sin(phi)*frogRadial,fz=Math.cos(phi)*frogRadial
  const frogY=cy+h*.51
  const frog=group(tree,fx,frogY,fz)
  frog.name='mochi-'+key
  const frogSwing=group(frog,0,0,0)
  const frogBaseYaw=Math.atan2(962-fx,5390-fz)
  frogSwing.rotation.y=frogBaseYaw
  mesh(frogSwing,loop,gold)
  const charm=face(frogSwing,materials[Math.abs(side)],0,-h*.51,0,h*450/460,h)
  if(side<0)charm.scale.x=-1
  const frogHookY=Math.max(26,h*.14)
  cyl(frog,gold,0,frogHookY*.5,0,1.45,frogHookY,1.45,6)
  const frogBranchIn=Math.max(30,frogRadial-treeRadius(frogY+frogHookY))
  const frogBough=group(frog,0,frogHookY,0)
  frogBough.rotation.y=phi
  const frogStemLen=Math.max(92,frogBranchIn+68)
  const frogStem=cyl(frogBough,0x1d3b24,0,frogStemLen*.09,-frogStemLen*.48,4.4,frogStemLen,8,6)
  frogStem.rotation.x=PI/2-.18
  for(let k=0;k<3;k++){
   const f=k/2.5,tz=-14-f*Math.min(frogStemLen*.75,110),ty=f*14
   const tuft=cyl(frogBough,k%2?0x183c24:0x274d2c,0,ty,tz,6+k*2,40+k*5,18+k*3,7)
   tuft.rotation.x=PI/2-.18
  }
  // Frost star anchor sits right at its top brass ring, hung vertically from a radial pine twig.
  const starY=cy+1.164*r
  const starMount=group(tree,ox,starY,oz)
  starMount.name='frost-star-'+key
  const starBranchIn=Math.max(30,radial-treeRadius(starY+Math.max(28,r*.42)))
  const stone=buildStar(starMount,r,starBranchIn,phi)
  const sparkMat=new T.SpriteMaterial({map:sparkle,color:colWarm.clone(),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:1})
  const spark=place(tree,new T.Sprite(sparkMat),ox,cy,oz+r+24)
  spark.visible=false
  const ringMat=new T.SpriteMaterial({map:ringMap,color:colWarm.clone(),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0})
  const haloRing=place(tree,new T.Sprite(ringMat),ox,cy,oz+r+20)
  haloRing.visible=false
  const choices=original?{bauble:original,mochi:frog,frostStar:starMount}:{mochi:frog,frostStar:starMount}
  return {
   key,choices,stone,frogSwing,frogBaseYaw,r,yaw,side,spark,sparkMat,haloRing,ringMat,
   ox,cy,oz,phi,mixOnly,photoIndex,mixRank:0,delay:0,phase:(typeof key==='number'?key:100+photoIndex)*2.4,
   shown:'none',from:'none',to:'none',startScale:1,curScale:1,
   animStart:-100,animDur:.5,animKind:'star',flipDir:1,settleAt:-100
  }
 }

 // Original ball or photo, angle around the trunk, centre height, size and facing.
 // The two mounts share a clearance envelope around the remaining balls and bows.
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
  const mixOnly=typeof key==='string',photoIndex=mixOnly?Number(key.slice(1)):-1
  let original=null
  if(!mixOnly){
   const {body,cap}=baubles[key],{x,y,z}=body.position
   original=group(tree,x,y,z)
   original.name='bauble-'+key
   original.add(body,cap)
   body.position.set(0,0,0);cap.position.set(0,cap.position.y-y,0)
  }
  const slot=makeSlot({key,original,cy,phi,h,side,mixOnly,photoIndex})
  slot.delay=mixOnly?.22+photoIndex*.045:i/23*.56
  return slot
 })

 // Order all 34 slots spatially in serpentine height bands so 50/50 strictly alternates
 // across the entire canopy, and sliding monotonically disperses changes evenly across the tree.
 const spatial=slots.slice().sort((u,v)=>{
  const bu=Math.round((2350-u.cy)/250),bv=Math.round((2350-v.cy)/250)
  if(bu!==bv)return bu-bv
  return bu%2?v.phi-u.phi:u.phi-v.phi
 })
 const evens=spatial.filter((_,i)=>i%2===0)
 const odds=spatial.filter((_,i)=>i%2===1)
 const half=evens.length
 for(let r=0;r<half;r++)evens[(r*7+3)%half].mixRank=r
 for(let r=0;r<odds.length;r++)odds[(r*7+11)%odds.length].mixRank=half+r

 function slotGoal(s,mode,frostCount){
  if(mode==='mix')return s.mixRank<frostCount?'frostStar':'mochi'
  if(s.mixOnly)return 'none'
  return mode
 }

 // Initialize ornament visibility immediately for the loaded config without initial pop.
 const initFrost=mixCount()
 for(const s of slots){
  const g=slotGoal(s,C.ornament,initFrost)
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
  const initVis=C.photoOn&&C.ornament!=='mix'?1:0
  p.visible=initVis>.5
  return {
   p,i,basePos,baseRot,spark,sparkMat,motes,
   swirlDir:i%2?1:-1,
   vis:initVis,fromVis:initVis,toVis:initVis,
   animStart:-100,animDur:.62,settleAt:-100
  }
 })

 const still=matchMedia('(prefers-reduced-motion: reduce)')
 let lastMode=C.ornament,lastFrost=initFrost,lastPhotoGoal=C.photoOn&&C.ornament!=='mix'?1:0

 function triggerSlots(now,reason){
  const mode=C.ornament,frostCount=mixCount()
  let changedIdx=0
  for(const s of slots){
   const g=slotGoal(s,mode,frostCount)
   if(g===s.to){
    // On star click into mix, give kept ornaments a subtle joyful shimmer sway.
    if(reason==='star'&&g!=='none'&&s.shown===g)s.settleAt=now+s.delay*.45
    continue
   }
   const isMorph=(s.shown==='mochi'&&g==='frostStar')||(s.shown==='frostStar'&&g==='mochi')
   s.from=s.shown
   s.to=g
   s.startScale=s.shown==='none'?0:s.curScale
   s.flipDir=g==='frostStar'||s.shown==='mochi'?1:-1
   if(reason==='mix'){
    // Rapid, responsive morph with tiny ripple stagger when dragging across multiple slots at once.
    s.animKind='morph'
    s.animDur=.48
    s.animStart=now+Math.min(.14,changedIdx*.018)
    changedIdx++
   }else{
    s.animKind=isMorph?'morph':'star'
    if(s.mixOnly&&g!=='none'){
     // Bloom out right as the corresponding photo dissolves into stardust.
     s.animStart=now+.26+s.photoIndex*.042
     s.animDur=.54
    }else if(s.mixOnly&&g==='none'){
     // Tuck away swiftly so the returning photo has clear space to unfold.
     s.animStart=now+s.photoIndex*.03
     s.animDur=.34
    }else{
     s.animStart=now+s.delay
     s.animDur=isMorph?.56:.46
    }
   }
   s.settleAt=s.animStart+s.animDur*(s.from==='none'?0:.44)
  }
  lastMode=mode
  lastFrost=frostCount
 }

 function triggerPhotos(now,instant=false){
  const goal=C.photoOn&&C.ornament!=='mix'?1:0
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
  onModeChange(){const now=time();triggerSlots(now,'star');triggerPhotos(now,false)},
  onMixChange(){triggerSlots(time(),'mix')},
  syncPhotos(){triggerPhotos(time(),false)}
 }

 tick.push(t=>{
  const curFrost=mixCount()
  if(lastMode!==C.ornament){
   triggerSlots(t,'star')
   triggerPhotos(t,false)
  }else if(C.ornament==='mix'&&curFrost!==lastFrost){
   triggerSlots(t,'mix')
  }
  const photoGoal=C.photoOn&&C.ornament!=='mix'?1:0
  if(photoGoal!==lastPhotoGoal)triggerPhotos(t,false)

  // 1. Update all 34 ornament slots.
  for(const s of slots){
   const {choices,stone,frogSwing,frogBaseYaw,r,yaw,side,spark,sparkMat,haloRing,ringMat,phase}=s
   const rawU=still.matches?1:(t-s.animStart)/s.animDur
   const u=clamp(rawU)
   const changing=s.from!==s.to
   const isMorph=s.animKind==='morph'
   let next=s.to,size=s.to==='none'?0:1,spinYaw=0,kickZ=0,liftY=0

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
      sparkMat.color.copy(s.to==='frostStar'?colFrost:colMochi)
      spark.scale.setScalar(195*Math.sin(PI*clamp(u/.95))**2.4)
     }
     haloRing.visible=u>.05&&u<.92
     if(haloRing.visible){
      const ru=(u-.05)/.87
      ringMat.color.copy(s.to==='frostStar'?colFrost:colMochi)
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
     // Full swap between two visible ornaments (star switch OR the frog and frost star).
     const swap=isMorph?.44:.42
     next=u<swap?s.from:s.to
     const targetCol=s.to==='frostStar'?colFrost:s.to==='mochi'?colMochi:colWarm
     if(u<swap){
      const p=u/swap
      if(isMorph){
       // Playful anticipatory puff then rapid twirl-shrink into the swap flash.
       const shrink=p<.22?1+.11*Math.sin(p/.22*PI):1-smooth((p-.22)/.78)
       size=Math.min(1.07,s.startScale*shrink)
       spinYaw=s.flipDir*PI*1.15*p*p
       kickZ=s.flipDir*.22*Math.sin(PI*p)
       liftY=14*Math.sin(PI*p)
      }else{
       size=s.startScale*(1-smooth(p))
       spinYaw=s.flipDir*PI*.65*p*p
      }
     }else{
      const v=(u-swap)/(1-swap)
      if(isMorph){
       // Elastic pop-in bounce + continuous pirouette unwind into natural pose.
       const pop=smooth(Math.min(1,v*1.38))+.16*Math.sin(v*PI*1.45)*(1-v)*(1-v*.3)
       size=Math.min(1.07,pop)
       spinYaw=-s.flipDir*PI*.92*Math.pow(1-v,2.35)
       kickZ=s.flipDir*.16*Math.sin(PI*v)*(1-v)
       liftY=10*Math.sin(PI*v)*(1-v)
      }else{
       size=smooth(v)+.16*Math.sin(PI*v)
       spinYaw=-s.flipDir*PI*.55*Math.pow(1-v,2)
      }
     }
     spark.visible=u>0&&u<1
     if(spark.visible){
      sparkMat.color.copy(targetCol)
      const peak=Math.exp(-(((u-swap)/.22)**2))
      spark.scale.setScalar((isMorph?215:182)*Math.max(Math.sin(PI*u)**3,peak*.92))
     }
     haloRing.visible=(isMorph||s.to!=='bauble')&&u>.24&&u<.96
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
   if(next==='mochi'){
    frogSwing.position.y=liftY
    frogSwing.rotation.set(0,frogBaseYaw+spinYaw,sway)
   }else if(next==='frostStar'){
    // Swing and twirl strictly around the top brass eye (0,0,0), keeping the cord locked.
    stone.rotation.set(
     .11*Math.cos(phase),
     yaw+side*.34+.095*Math.cos(phase)+(still.matches?0:.19*Math.sin(.74*t+phase))+spinYaw,
     sway
    )
    stone.position.set(0,1.164*r,0).applyEuler(stone.rotation).negate()
    stone.position.y+=liftY*.6
   }
  }

  // 2. Update the 10 hanging photographs (starlight flutter-away hide & bloom return).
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
