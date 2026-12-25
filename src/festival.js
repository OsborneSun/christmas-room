
function signRecipient(cfg){
 // An earlier template used the first greeting line for a nickname.
 if(cfg.recipient!=null)return cfg.recipient
 const first=(cfg.line1||'').trim()
 return first&&!/[，,。！!]|圣诞快乐/.test(first)?first:''
}
function buildFestival(a){
 const {T,S,V,rgb,place,group,mesh,mat,basic,cube,cyl,ball,ring,flat,face,faced,tube,texture,surface,gold,red,pine,cream,black,navy,ao,shade,label,halo,light,bow,rnd,bind,touches,elapsed,tick,edits,wood,dark}=a
 const tree=bind(group(S,-962,0,300),'tree','轻点树枝，切换树灯',[50,1320,0])
 const top=bind(group(tree,0,2564,0),'star','轻点树顶星，切换挂件')
 const stars=[basic(0xffe284),basic(0xfff6d6),basic(0xe99423)],giftSpark=basic(0xfff6d6)
 for(let i=0;i<8;i++){
 let s=mesh(top,new T.OctahedronGeometry(1),stars[i%3]);s.scale.set(24,i%2?94:139,23);s.rotation.z=i*PI/4
 }
 const starglow=halo(top,0,0,79,550,0xffb145,.52)
 const starLight=light(top,0,0,68,0xffc971,.5,670)
 const starColors=stars.map(s=>s.color.clone())
 cyl(tree,dark,0,312,0,74,570)
 shade(-960,350,2330,2217)
 // Branched boughs, folded needle clusters and a dense interior canopy.
 let pos=[],colors=[],normal=[]
 const greens=[0x123323,0x244829,0x36532b,0x112d29,0x355632,0x09291c].map(rgb)
 function tri(a,b,c,col){
 let n=V().subVectors(b,a).cross(V().subVectors(c,a)).normalize()
 for(let v of [a,b,c]){pos.push(v.x,v.y,v.z);colors.push(col.r,col.g,col.b);normal.push(n.x,n.y,n.z)}
 }
 const radius=y=>76+(2365-y)*.359
 for(let j=0;j<18;j++){
 let by=300+j*116,r=radius(by),count=Math.round(8+r/29)
 cyl(tree,0x132e1b,0,by+73,0,Math.max(14,r*.35),255,r*.87,17)
 for(let k=0;k<count;k++){
 let phi=(k+rnd()*.73)/count*tau+j*.8,dir=V(Math.cos(phi),0,Math.sin(phi)),side=V(-dir.z,0,dir.x)
 let reach=r*(.89+rnd()*.17),y=by+rnd()*92
 for(let v=0;v<9;v++){
 let f=v/9,base=dir.clone().multiplyScalar(reach*(.48+.54*f));base.y=y+65-123*f+27*Math.sin(PI*f)
 let z=(v%2?1:-1)*(.38+rnd()*.94),d=dir.clone().addScaledVector(side,z).normalize(),len=(86+rnd()*67)*(1-f*.5)*Math.min(1,r/182)
 let end=base.clone().addScaledVector(d,len);end.y+=rnd()*52-20
 let col=greens[~~(rnd()*greens.length)]
 for(let sign of [-1,1]){
 let ou=base.clone().addScaledVector(side,sign*len*.43);ou.y-=len*.31
 tri(base,ou,end,col)
 for(let h=0;h<6;h++){
 let b=base.clone().lerp(end,h/7),e=b.clone().addScaledVector(side,sign*(24+rnd()*29)*(1-h*.095)).addScaledVector(d,31);e.y+=rnd()*39-18
 tri(b,b.clone().addScaledVector(d,16).addScaledVector(V(0,1,0),12),e,greens[(k+h)%greens.length])
 }
 }
 }
 }
 }
 let geo=new T.BufferGeometry()
 for(let [k,buf] of [['position',pos],['normal',normal],['color',colors]])geo.setAttribute(k,new T.Float32BufferAttribute(buf,3))
 let needles=mesh(tree,geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 needles.receiveShadow=false
 // Stagger the windings. Give the wider bottom branches more lights per row.
 const bulbs=[],phases=[],sizes=[],palette=[]
 for(let i=0;i<1580;i++){
 let u=1-Math.pow(1-i/1580,.635),y=326+u*2010,p=u*PI*23
 if(i%3){p+=rnd()*tau;y+=rnd()*124-62}
 else {p+=Math.sin(i*8.36)*.083;y+=Math.cos(i*1.8)*25}
 let r=radius(y)+45+rnd()*69
 bulbs.push(Math.sin(p)*r,y,Math.cos(p)*r);phases.push(rnd()*tau);sizes.push(64+rnd()*122)
 palette.push(...[ [1,.21,.23],[.28,.55,1],[.36,1,.55],[1,.72,.15],[1,.45,.87] ][i%5])
 }
 let lights=new T.BufferGeometry()
 for(let [k,b,n] of [['position',bulbs,3],['phase',phases,1],['size',sizes,1],['tint',palette,3]])lights.setAttribute(k,new T.Float32BufferAttribute(b,n))
 const uniforms={uTime:{value:0},uWave:{value:1},uOn:{value:1},uCol:{value:0},uMagic:{value:0},uScale:{value:1},uDream:{value:0},uBorn:{value:1}}
 // Screen blend limits the energy of overlapping halos. All values here are display colours.
 const lm=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.CustomBlending,
 blendSrc:T.OneFactor,blendDst:T.OneMinusSrcColorFactor,blendEquation:T.AddEquation,
 vertexShader:`attribute float phase,size;attribute vec3 tint;
 uniform float uTime,uWave,uOn,uCol,uMagic,uScale,uDream,uBorn;
 varying vec3 col;varying float power,glint,coreWidth;
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
 float h=clamp((position.y-290.)/2110.,0.,1.);
 float mask=mix(1.-smoothstep(0.,.22,uWave-(1.-h)*.76),smoothstep(0.,.22,uWave-h*.76),uOn);
 float variation=fract(phase*7.37);
 float pulse=.5+.5*sin(phase+uTime*(1.35+1.12*variation)+.65*cos(phase*3.+uTime*3.1));
 glint=pow(pulse,6.)*smoothstep(85.,185.,size);
 power=mask*(.57+.29*pulse+.16*variation+.13*glint)+uMagic*.58;
 power=mix(power,.59+.29*sin(phase+uTime*2.2),uDream)*uBorn;
 vec3 warm=mix(vec3(1.,.57,.19),vec3(1.,.93,.72),variation);
 col=mix(mix(warm,tint,uCol),mix(vec3(1.,.13,.42),vec3(1.,.74,.94),.45+.44*sin(phase)),uDream);
 float px=clamp(size*uScale/max(1.,-p.z)*mix(1.07+.18*glint,.98,uDream),6.,mix(64.,58.,uDream));
 gl_PointSize=px;coreWidth=max(1.55/px,.113+.035*variation+.013*uDream);
 }`,
 fragmentShader:`varying vec3 col;varying float power,glint,coreWidth;uniform float uDream,uCol;
 void main(){
 vec2 q=2.*gl_PointCoord-1.;float r=length(q);
 float core=1.-smoothstep(coreWidth*.31,coreWidth*1.48,r);
 float ray=exp(-min(abs(q.x),abs(q.y))*36.)*pow(max(0.,1.-r),2.4);
 float halo=exp(-5.6*r)*(.44+.245*glint+.07*uDream);
 vec3 pearl=mix(col,vec3(1.,.99,.91),.63-.4*max(uCol,uDream));
 vec3 l=power*(pearl*core+col*(halo+.52*ray*glint)*(1.-.69*core));
 gl_FragColor=vec4(min(l,vec3(.985,.976,.957)),1.);
 }`})
 const bulbsObj=place(tree,new T.Points(lights,lm));bulbsObj.frustumCulled=false
 let treeLight=light(tree,0,1270,1025,0xffcc79,1.34,2170)
 const warmTreeCol=rgb(0xffcc79),colorTreeCol=rgb(0xffe1c2)
 let colMix=+C.color
 a.treeFX={wave:10,on:+C.lights,col:colMix,magic:0,time:0}
 tick.push((t,dt)=>{
 let m=clamp(1-(t-magic)/2.35)
 colMix=lerp(colMix,+C.color,clamp((dt||.016)*4.2))
 const lit=C.lights?smooth((t-lightAt-.69)*3.5):1-smooth((t-lightAt)*3.5)
 const gleam=lit*(.94+.055*Math.sin(t*2.3))+.33*m
 const twinkle=Math.max(0,1-elapsed('star',t)/.58)**2
 starglow.material.opacity=.78*gleam+.6*twinkle;starLight.intensity=.61*gleam+twinkle
 stars.forEach((s,i)=>s.color.copy(starColors[i]).multiplyScalar(.13+.81*gleam))
 uniforms.uTime.value=t;uniforms.uWave.value=t-lightAt;uniforms.uOn.value=+C.lights;uniforms.uCol.value=colMix;uniforms.uMagic.value=m
 uniforms.uScale.value=a.renderer.domElement.height/(2*Math.tan(a.eye.fov*PI/360))
 treeLight.color.copy(warmTreeCol).lerp(colorTreeCol,colMix)
 treeLight.intensity=.85*(C.lights?smooth(t-lightAt):1-smooth(t-lightAt))+.91*m
 a.treeFX.wave=t-lightAt;a.treeFX.on=+C.lights;a.treeFX.col=colMix;a.treeFX.magic=m;a.treeFX.time=t
 })
 const burgundy=new T.MeshPhongMaterial({color:rgb(0xcb1024),specular:0xb58664,shininess:68})
 burgundy.userData.finish="BAUBLE"
 const baubles=[]
 for(let i=0;i<93;i++){
 let u=i*.0106,y=322+u*1890,ang=i*2.39996,r=radius(y)+62,x=Math.sin(ang)*r,z=Math.cos(ang)*r
 if(i%7===0){bow(tree,x,y,z,1.85-u*.55).rotation.y=ang;continue}
 let rr=(31+rnd()*30)*(1.14-u*.36)
 baubles[i]={body:ball(tree,i%3?burgundy:gold,x,y,z,rr),cap:cyl(tree,gold,x,y+rr,z,rr*.24,14)}
 }
 for(let i=0;i<299;i++){
 let y=352+i*6.29,p=i*.154,r=radius(y)+72
 ball(tree,gold,Math.sin(p)*r,y-56*Math.abs(Math.sin(p*3)),Math.cos(p)*r,8.1)
 }
 // Individual solid card frames. Image data is mapped to each card's own front surface.
 const photos=[]
 const anchors=[
  [-105,1985],[125,1860],
  [-250,1695],[22,1620],[285,1525],
  [-370,1385],[-68,1335],[265,1245],
  [-455,1075],[-145,1025],[155,990],
  [-425,750],[-35,685]
 ]
 const photoBaseW=135,photoBaseH=134,photoBaseArea=128*128,photoMaxW=178,photoMaxH=178
 const photoBorderSide=8,photoBorderTop=13.5,photoBorderBottom=31.5
 const photoFaceY=(photoBorderBottom-photoBorderTop)/2
 // Keep the bottom margin independent of both the still and the live video texture.
 function printCaption(item){
  const record=C.photos[item.index]||{},clean=s=>String(s??'').replace(/\s+/g,' ').trim()
  const name=clean(record.text),date=clean(record.date),w=item.w,h=photoBorderBottom
  const plane=item.caption
  plane.visible=!!(name||date)
  if(!plane.visible)return
  const key=JSON.stringify([name,date,w,item.h])
  if(plane.userData.caption===key)return
  plane.userData.caption=key
  const map=plane.material.map,canvas=map.image,c=canvas.getContext('2d')
  plane.position.y=(h-item.h)/2
  plane.scale.set(w,h,1)
  canvas.width=960;canvas.height=Math.ceil(960*h/w)
  c.scale(canvas.width/w,canvas.height/h)
  c.textAlign='center';c.textBaseline='middle'
  const space=w-36,ink='TimesDigits,HearthDigits,STKaiti,KaiTi,"Songti SC",SimSun,serif'
  const font=size=>'bold '+size+'px '+ink
  let size=10.2,lines=[]
  const available=date?17.6:25.5
  if(name){
   for(;size>=3;size-=.2){
    c.font=font(size);lines=[]
    if(c.measureText(name).width<=space){lines=[name];break}
    if(size>=8.4)continue
    let part=''
    for(const ch of name){
     if(part&&c.measureText(part+ch).width>space){lines.push(part);part=''}
     part+=ch
    }
    if(part)lines.push(part)
    if(lines.length*size*1.12<=available)break
   }
   if(lines.length===2){
    // Balance two short lines, preferring a sentence break over a split word.
    const chars=Array.from(name)
    let best=Infinity
    for(let i=1;i<chars.length;i++){
     const top=chars.slice(0,i).join(''),bottom=chars.slice(i).join('')
     const a=c.measureText(top).width,b=c.measureText(bottom).width
     if(Math.max(a,b)>space||/^[，。；！、？）”]/.test(bottom)||/[（“]$/.test(top))continue
     const cost=Math.abs(a-b)+(/[a-z0-9]$/i.test(top)&&/^[a-z0-9]/i.test(bottom)?space:0)-(/[，！。？]$/.test(top)?space*.38:0)
     if(cost<best){best=cost;lines=[top,bottom]}
    }
   }
   c.fillStyle='#3b1b16'
   const step=Math.min(1.12*size,available/lines.length)
   lines.forEach((s,i)=>c.fillText(s,w/2,(date?(lines.length===1?11.5:10.1):h/2)+(i-(lines.length-1)/2)*step,space))
  }
  if(date){
   c.font='bold '+(name?7.4:9.8)+'px TimesDigits,HearthDigits,Georgia,SimSun,serif'
   c.fillStyle='#71262b';c.fillText(date,w/2,name?24:h/2,space)
  }
  map.needsUpdate=true
 }
 function mountPrints(){
  const paper=new T.MeshLambertMaterial({color:rgb(0xfff2d5),emissive:rgb(0xc7b89d)})
  for(const item of photos){
   item.cardMesh.material=paper
   const letters=texture(1,1,()=>{},false)
   letters.depthWrite=false
   item.caption=face(item.p,letters,0,0,4.82,1,1)
   item.caption.name='Photo caption'
  }
  const ribbon=group(sign,-217,299,61)
  ribbon.name='立牌蝴蝶结';ribbon.rotation.z=.15
  const satin=(color,specular,shininess,emissive)=>new T.MeshPhongMaterial({
   color:rgb(color),specular:rgb(specular),shininess,emissive:rgb(emissive),side:T.DoubleSide})
  const fabrics=[satin(0xe01c33,0xff9789,32,0x69051a),satin(0xffbe54,0xffedb0,40,0xa3641f),satin(0x9c0b21,0xff8064,29,0x43030c)]
  for(const row of signBowMesh){
   const g=new T.BufferGeometry(),pos=new Int16Array(asBytes(row.xyz).buffer)
   g.setAttribute('position',new T.BufferAttribute(Float32Array.from(pos,v=>v/128),3))
   g.setIndex(new T.BufferAttribute(new Uint16Array(asBytes(row.idx).buffer),1))
   g.computeVertexNormals()
   // The software renderer accepts one material per mesh.
   let start=0
   row.counts.forEach((count,i)=>{
    if(!count)return
    const part=new T.BufferGeometry()
    for(const key of ['position','normal'])part.setAttribute(key,g.attributes[key])
    part.setIndex(new T.BufferAttribute(g.index.array.subarray(start,start+count),1));start+=count
    const fabric=mesh(ribbon,part,fabrics[i])
    fabric.name=row.name;fabric.castShadow=true;fabric.userData.blender=true
   })
  }
 }
 function fitPhotoCard(item,nw,nh){
  const aspect=nw>0&&nh>0?nw/nh:1
  let pw=Math.sqrt(photoBaseArea*aspect),ph=pw/aspect
  const limit=Math.min(1,photoMaxW/pw,photoMaxH/ph)
  pw*=limit;ph*=limit
  const cardW=pw+photoBorderSide*2,cardH=ph+photoBorderTop+photoBorderBottom
  item.w=cardW;item.h=cardH;item.pw=pw;item.ph=ph
  item.cardMesh.scale.set(cardW,cardH,9)
  item.photoMesh.scale.set(pw/photoBaseW,ph/photoBaseH,1)
  item.photoMesh.position.y=photoFaceY
  item.clipMesh.position.y=cardH/2+2.5
  const botY=cardH/2-3.5,topY=Math.max(170,cardH/2+80.5)
  item.stringMesh.position.y=(topY+botY)/2
  item.stringMesh.scale.y=topY-botY
  printCaption(item)
  const dyTop=cardH/2-89.5,dxStar=Math.max(14,cardW/2-12)-54
  for(const detail of item.p.children){
   if(!detail.name.startsWith('Blender · '))continue
   if(!detail.userData.basePositions){
    detail.geometry=detail.geometry.clone()
    detail.userData.basePositions=Float32Array.from(detail.geometry.attributes.position.array)
   }
   const base=detail.userData.basePositions,posAttr=detail.geometry.attributes.position
   for(let k=0;k<posAttr.count;k++){
    const bx=base[k*3],by=base[k*3+1],bz=base[k*3+2]
    if(by>0)posAttr.setXYZ(k,bx,by+dyTop,bz)
    else posAttr.setXYZ(k,bx+Math.sign(bx)*dxStar,by-dyTop+4.25,bz)
   }
   posAttr.needsUpdate=true
   detail.geometry.computeBoundingSphere()
  }
  a.renderer.shadowMap.needsUpdate=true
  a.onPhotoResize?.(item.index)
 }
 function picture(p,w,h,band=0,onLoad=null){
 let m=texture(w,h,c=>{c.fillStyle='#efe0bf';c.fillRect(0,0,w,h)},false)
 m.transparent=false;const warmWhite=rgb(0xfff1db)
 // Let the visitor see the unshadowed print as the lens approaches.
 tick.push(()=>{let d=p.getWorldPosition(V()).distanceTo(a.eye.position)
 m.color.copy(warmWhite).multiplyScalar(1-(band ? .10 : .12)*smooth((d-1800)/3150))})
 let stamp=0,url,previousCaption,stillCanvas=null
 function ensureStill(tw,th){
  if(!stillCanvas)stillCanvas=document.createElement('canvas')
  if(stillCanvas.width!==tw||stillCanvas.height!==th){stillCanvas.width=tw;stillCanvas.height=th}
  return stillCanvas
 }
 function restoreStill(){
  if(band||!stillCanvas)return
  const canvas=m.map.image,c=canvas.getContext('2d')
  c.globalAlpha=1;c.drawImage(stillCanvas,0,0,canvas.width,canvas.height)
  m.map.needsUpdate=true
 }
 function paintLive(videoEl,stillBlend=0){
  if(band||!videoEl||!videoEl.videoWidth||!videoEl.videoHeight)return
  const canvas=m.map.image,c=canvas.getContext('2d'),tw=canvas.width,th=canvas.height
  const vw=videoEl.videoWidth,vh=videoEl.videoHeight
  const sc=Math.max(tw/vw,th/vh),dw=vw*sc,dh=vh*sc
  c.globalAlpha=1
  c.drawImage(videoEl,(tw-dw)/2,(th-dh)/2,dw,dh)
  if(stillBlend>0&&stillCanvas){
   c.globalAlpha=clamp(stillBlend)
   c.drawImage(stillCanvas,0,0,tw,th)
   c.globalAlpha=1
  }
  m.map.needsUpdate=true
 }
 return {m,paintLive,restoreStill,draw:(data,caption='')=>{
 if(data===url&&caption===previousCaption)return
 const generation=++stamp;url=data;previousCaption=caption
 const src=new Image()
 src.onload=()=>{if(generation!==stamp)return
 if(!band){
  const nw=src.naturalWidth||1,nh=src.naturalHeight||1
  const texScale=Math.max(w,h)/Math.max(nw,nh)
  const tw=Math.max(1,Math.round(nw*texScale)),th=Math.max(1,Math.round(nh*texScale))
  const sc=ensureStill(tw,th).getContext('2d')
  sc.fillStyle='#efe0bf';sc.fillRect(0,0,tw,th)
  sc.drawImage(src,0,0,tw,th)
  let canvas=m.map.image
  if(canvas.width!==tw||canvas.height!==th){
   canvas=document.createElement('canvas');canvas.width=tw;canvas.height=th
   const c=canvas.getContext('2d')
   c.drawImage(stillCanvas,0,0,tw,th)
   const oldMap=m.map,nextMap=new T.CanvasTexture(canvas)
   nextMap.encoding=T.sRGBEncoding;nextMap.anisotropy=4
   m.map=nextMap;m.needsUpdate=true
   oldMap?.dispose()
  }else{
   const c=canvas.getContext('2d')
   c.drawImage(stillCanvas,0,0,tw,th)
   m.map.needsUpdate=true
  }
  onLoad?.(nw,nh)
  return
 }
 const c=m.map.image.getContext('2d'),photoHeight=h-band
 const scale=Math.max(w/src.naturalWidth,photoHeight/src.naturalHeight)
 const width=src.naturalWidth*scale,height=src.naturalHeight*scale
 c.fillStyle='#fff2cd';c.fillRect(0,0,w,h)
 c.drawImage(src,(w-width)/2,(photoHeight-height)/2,width,height)
 c.fillStyle='#fff2cd';c.fillRect(0,photoHeight,w,band)
 if(caption){
  const font='px TimesDigits,HearthDigits,STKaiti,KaiTi,Georgia,SimSun,serif',size=band*.54
  c.font='bold '+size+font
  const fittedSize=size*Math.min(1,w*.91/c.measureText(caption).width)
  c.font='bold '+fittedSize+font
  c.fillStyle='#542b13';c.textAlign='center';c.textBaseline='middle'
  c.fillText(caption,w/2,photoHeight+band/2)
 }
 m.map.needsUpdate=true
 }
 if(data)src.src=data
 }}
 }
 function createPhotoItem([x,y],i,tilt,template=null){
  let z=Math.sqrt(Math.max(1,radius(y)**2-x*x))+183
  // The far-left card sits beside a bauble that can hide its right edge.
  if(i===8)z+=75
  let p=bind(group(tree,x,y,z),'photo-'+i,'树上照片 '+(i+1))
  p.rotation.z=tilt;p.rotation.y=-x*.00037
  const item={index:i,p,w:151,h:179,pw:photoBaseW,ph:photoBaseH}
  let card=picture(p,740,740,0,(nw,nh)=>fitPhotoCard(item,nw,nh))
  item.card=card
  if(template){
   item.cardMesh=mesh(p,template.cardMesh.geometry,cream,0,0,0);item.cardMesh.scale.set(151,179,9);item.cardMesh.castShadow=true;item.cardMesh.userData.blender=template.cardMesh.userData.blender
   item.photoMesh=face(p,card.m,0,photoFaceY,5,photoBaseW,photoBaseH)
   item.clipMesh=mesh(p,template.clipMesh.geometry,wood,0,92,9);item.clipMesh.scale.set(11,35,14);item.clipMesh.rotation.z=.092;item.clipMesh.userData.blender=template.clipMesh.userData.blender
   item.stringMesh=mesh(p,template.stringMesh.geometry,gold,0,128,1);item.stringMesh.scale.set(1.35,84,1.35);item.stringMesh.userData.blender=template.stringMesh.userData.blender
   for(const detail of template.p.children){
    if(!detail.name.startsWith('Blender · '))continue
    const clone=detail.clone()
    clone.geometry=detail.geometry.clone()
    clone.userData={...detail.userData,blender:true}
    delete clone.userData.basePositions
    p.add(clone)
   }
  }else{
   item.cardMesh=cube(p,cream,0,0,0,151,179,9);item.cardMesh.castShadow=true
   item.photoMesh=face(p,card.m,0,photoFaceY,5,photoBaseW,photoBaseH)
   item.clipMesh=cube(p,wood,0,92,9,11,35,14);item.clipMesh.rotation.z=.092
   item.stringMesh=cyl(p,gold,0,128,1,1.35,84)
  }
  photos.push(item)
  return item
 }
 anchors.slice(0,10).forEach((pos,i)=>createPhotoItem(pos,i,(rnd()-.5)*.35))
 function mountExtraPhotos(){
  const extraTilts=[-.1,.08,-.07]
  const template=photos[0]
  for(let i=10;i<anchors.length;i++)createPhotoItem(anchors[i],i,extraTilts[(i-10)%extraTilts.length],template)
 }
 const frame=bind(group(S,624,2294,-574),'frame','近看壁炉上的画')
 const photoHeight=728,captionHeight=70
 const fw=photoHeight*3/2,fh=photoHeight+captionHeight
 cube(frame,dark,0,0,-37,fw+150,fh+150,69)
 for(let [m,r,z,w] of [[gold,83,0,21],[0x663112,52,1,44],[gold,25,12,17],[0xfdd08a,7.5,5,16],[0x411b09,36,16,10]])for(let d of [-1,1]){
 cube(frame,m,0,d*(fh/2+r),z,fw+r*2+w,w,34);cube(frame,m,d*(fw/2+r),0,z,w,fh+r*2+w,34)
 }
 for(let i of [-1,1]){
 for(let j=-20;j<=20;j++)ball(frame,gold,j*(fw/2+21)/20,i*457,24,8,9,8)
 for(let j=-12;j<=12;j++)ball(frame,gold,i*(fw/2+58),j*34,24,8)
 tube(frame,gold,[[0,479,9],[i*38,541,10],[i*105,497,12],[i*179,526,15],[i*200,492,16]],9)
 }
 const textureScale=1.5,print=picture(frame,fw*textureScale,fh*textureScale,captionHeight*textureScale)
 const panel=face(frame,print.m,0,0,23,fw,fh),panelGeometry=panel.geometry
 panel.name='frame-print'
 function placeFrameDetails(){
 // The Blender model uses the old opening width. Keep the new panel and shift each carved corner.
 panel.geometry=panelGeometry
 const offset=(fw-1318)/2
 for(const carving of frame.children){
  if(!carving.name.startsWith('Blender · '))continue
  const geometry=carving.geometry.clone(),positions=geometry.attributes.position
  for(let i=0;i<positions.count;i++){
   const x=positions.getX(i)
   if(Math.abs(x)>400)positions.setX(i,x+Math.sign(x)*offset)
  }
  carving.geometry=geometry
 }
 }
 const sign=bind(group(S,-407,607,1215),'sign','树旁的圣诞祝福');sign.rotation.y=-.03;sign.rotation.x=-.06
 for(let i of [-1,1])cube(sign,dark,i*187,-345,-29,31,522,49)
 cube(sign,dark,0,0,0,526,673,45)
 for(let i of [-1,1]){cube(sign,gold,0,321*i,24,498,6,4);cube(sign,gold,247*i,0,24,6,648,4)}
 const signM=texture(810,1060,()=>{},false);signM.transparent=false;const page=face(sign,signM,0,0,24,481,623)
 tick.push(()=>signM.color.setScalar(1-.12*smooth((a.eye.position.z-2210)/2900)))
 const signShadow=shade(-405,1270,868,425)
 function clock(now){
 if(!C.sign.on)return
 const cfg=C.sign,c=signM.map.image.getContext('2d')
 let inks={red:['#ac2026','#530b13','#ffdd96'],black:['#1b312a','#0a1412','#ffe4aa'],parch:['#ffecc5','#b18454','#5f301f']}[cfg.style]
 let grad=c.createLinearGradient(0,0,750,1010);grad.addColorStop(0,inks[0]);grad.addColorStop(1,inks[1]);c.fillStyle=grad;c.fillRect(0,0,810,1060)
 c.strokeStyle=inks[2];c.lineWidth=3;c.strokeRect(25,25,760,1010);c.lineWidth=1;c.strokeRect(34,34,742,992)
 c.fillStyle=inks[2];c.textAlign='center'
 function line(s,size,y,f='bold '){c.font=f+size+'px TimesDigits,HearthDigits,Georgia,STKaiti,KaiTi,SimSun,serif';c.fillText(s,405,y,679)}
 const who=signRecipient(cfg)||C.to,dy=cfg.days?0:64
 line(cfg.first,143,302+dy);line(cfg.second,125,452+dy,'italic bold ')
 if(who){
  line('to',66,583+dy,'italic ')
  c.lineWidth=2
  for(const dir of [-1,1]){
   c.beginPath();c.moveTo(405+dir*62,564+dy);c.lineTo(405+dir*174,564+dy);c.stroke()
  }
  line(who,99,722+dy)
 }
 if(cfg.days){
  // Count local calendar dates, including the first day, irrespective of DST.
  const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())
  const days=(today-Date.parse(C.date))/86400000+1
  if(days>=1)line('我们在一起的第 '+days+' 天',39,867)
 }
 signM.map.needsUpdate=true
 }
 edits.push(()=>{
 photos.forEach(({p,card},i)=>{p.visible=C.photoOn&&C.ornament!=='mochi';if(C.photoOn&&C.photos[i]){card.draw(C.photos[i].image);printCaption(photos[i]);touches.find(r=>r.obj===p).name='#'+(i+1)+' '+C.photos[i].text}})
 ornamentApi?.syncPhotos?.()
 const caption=[C.frame.text,C.frame.date].map(value=>value.replace(/\s+/g,' ').trim()).filter(Boolean).join(' · ')
 print.draw(C.frame.image,caption)
 sign.visible=signShadow.visible=C.sign.on;clock(new Date())
 })
 // Wrapped parcels with separate hinged lids and tiny keepsakes.
 const paper=wrappingPaper(a)
 const boxes=[[-1697,1381,317,327,red],[-1323,1592,353,291,pine],[-987,1415,359,393,0x951524],[-745,1588,254,224,pine],[80,1206,240,246,red],[1910,1720,278,294,pine],[1009,506,306,324,cream],[1329,517,232,247,cream],[1814,339,314,282,red],[-240,735,258,276,0x772627],[-1542,1109,243,418,0xb8873c],[2170,1270,262,277,red]]
 boxes.forEach(([x,z,w,h,col],i)=>{
 let p=group(S,x,6,z);p.name="package-"+i;p.rotation.y=rnd()*.46-.21
 if(i===5)p.rotation.y=.427
 if(i===11)p.rotation.y=.12
 let rib=col===cream||i===3?red:gold
 col=paper(col,i)
 if(i<6)bind(p,'gift-'+i,'打开或收起第 '+(i+1)+' 份礼物',[0,h*.74,0])
 cube(p,col,0,h*.45,0,w,h*.9,w*.89).castShadow=true
 cube(p,rib,0,h*.46,0,w*.139,h*.91,w*.901);cube(p,rib,0,h*.46,0,w*1.012,h*.91,w*.124)
 cube(p,dark,0,h*.904,0,w*.955,9,w*.841)
 let lid=group(p,0,h*.91,-w*.46);lid.name="parcelLid-"+i
 cube(lid,col,0,12,w*.46,w*1.042,h*.162,w*.931)
 cube(lid,rib,0,12,w*.46,w*.15,h*.18,w*.94);cube(lid,rib,0,12,w*.46,w*1.05,h*.19,w*.126)
 let b=bow(lid,0,h*.124,w*.46,w/218,rib);b.rotation.x=-.54
 shade(x,z,1.75*w,w*1.83)
 if(i>=6)return
 // The lid's inner face is lined, so the ribbons never run through the silhouette.
 const inside=i%2?0x10332c:0x5b1421
 cube(lid,gold,0,10-h*.095,w*.46,w*1.014,4,w*.91)
 cube(lid,inside,0,7-h*.095,w*.46,w*.984,4,w*.88)
 cube(p,inside,0,h*.904+5,0,w*.89,3,w*.79)
 let prize=group(p,0,h,0);prize.name="prize-"+i;let glow=halo(prize,0,0,-42,376,i===3?0x9cdeff:0xffb348)
 makeKeepsake(a,prize,i)
 let spray=[];for(let j=0;j<15;j++)spray.push(ball(p,giftSpark,0,0,0,5))
 p.userData.dynamic=true
 // Reverse the same playhead so the keepsake clears the lid, even mid-click.
 let opened=false,at=0,offset=0
 const progress=t=>clamp(offset+(t-at)*(opened?1:-1.25),0,.92)
 tick.push(t=>{
 const age=elapsed('gift-'+i,t)
 if(opened!==game.gifts.has(i)){
 const event=t-age
 offset=progress(event);at=event;opened=!opened
 }
 const d=progress(t),u=smooth(d*1.64)
 // A short swing leaves the rear edge of the scarf box clear of the table.
 lid.rotation.x=-(i===5?1.59:1.9)*u
 const rise=smooth((d-.33)/.59)*u
 prize.visible=rise>0
 prize.position.set(0,h-6+rise*(i===5?237:i===1?216:193)+rise*10*Math.sin(2*t+i),rise*w*.34)
 prize.scale.setScalar(rise*(i===5?1.42:i===3||i===4?1.04:1.22))
 prize.rotation.set(i===5?.08:-.21,Math.atan2(-x,5690-z)-p.rotation.y+.23*Math.sin(1.71*t+i),.063*Math.sin(t*2+i))
 glow.material.opacity=.61+.14*Math.sin(3*t+i)
 spray.forEach((s,j)=>{s.visible=opened&&age<1.8&&u>.12;if(s.visible){s.position.set(Math.sin(6*j)*128*age,h+age*(490+10*j)-287*age*age,Math.cos(2*j)*132*age);s.scale.setScalar(7*clamp(1.8-age))}})})
 })
 return {top,tree,photos,sign,frame,placeFrameDetails,mountExtraPhotos,mountPrints,clock,uniforms,bulbsObj,baubles}
}

// Each prize has its own silhouette. The fronts stay turned toward the visitor.
function makeKeepsake(a,p,i){
 const {T,mesh,group,rgb,ball,tube,cyl,bow,ring,basic}=a
 const finish=(color,shine=18,emission=.28)=>new T.MeshPhongMaterial({
 color:rgb(color),emissive:rgb(color),emissiveIntensity:emission,specular:rgb(shine>30?0xffda9e:0x55311c),shininess:shine})
 const sugar=finish(0xfffbea,14,.65),ruby=finish(0xe3213d),honey=finish(0xffbc37,56,.54)
 function biscuit(path,depth,edge,material){
 const g=new T.ExtrudeGeometry(path,{depth,bevelSize:edge,bevelThickness:edge,bevelSegments:5,curveSegments:10})
 return mesh(p,g,material,0,0,-depth/2)
 }
 if(i===0){
 const c=new T.Shape()
 c.moveTo(0,99)
 // Trace rounded shoulders, hands, boots and head as a single baked outline.
 for(const s of [1,-1]){
 const half=[
 [42,99,55,52,28,29],[49,32,73,45,81,24],[89,3,61,-7,39,-10],
 [34,-24,70,-57,52,-76],[34,-94,12,-77,8,-54],[6,-49,3,-47,0,-47]]
 if(s===1)for(const b of half)c.bezierCurveTo(...b)
 else for(let n=half.length-1;n>=0;n--){
 const [x,y,u,v]=half[n],prev=half[n-1]
 c.bezierCurveTo(-u,v,-x,y,prev?-prev[4]:0,prev?prev[5]:99)
 }
 }
 biscuit(c,20,6,finish(0xd97930,13,.36))
 const dark=finish(0x441b0f),mint=finish(0x1db394)
 for(let s of [-1,1]){
 ball(p,dark,s*17,65,17,6,7,4);ball(p,sugar,s*17-1,67,21,1.8)
 ball(p,ruby,s*28,54,17,6,4,3)
 for(let foot of [false,true]){
 const points=foot?[[14,-64],[20,-56],[28,-59],[33,-50],[41,-52],[47,-45]]:[[55,1],[61,10],[53,17],[60,25],[54,34]]
 tube(p,sugar,points.map(([x,y])=>[s*x,y,17]),3.5,26)
 }
 }
 tube(p,sugar,[[-16,53,17],[-9,46,17],[0,44,17],[9,46,17],[16,53,17]],3)
 tube(p,sugar,[[-35,79,17],[-23,82,17],[-13,77,17],[0,82,17],[13,77,17],[23,82,17],[35,79,17]],3.2,32)
 const ribbon=bow(p,0,25,20,.55,ruby)
 ribbon.scale.y=.49
 for(let j=0;j<2;j++)ball(p,j?ruby:mint,0,3-j*23,18,7.6,7.6,5)
 }else if(i===1){
 const s=new T.Shape()
 for(let j=0;j<10;j++){
 const r=j%2?45:94,x=r*Math.sin(j*PI/5),y=r*Math.cos(j*PI/5)
 if(!j)s.moveTo(x,y);else s.lineTo(x,y)
 }
 s.closePath();biscuit(s,16,7,honey)
 const facets=[]
 for(let j=0;j<10;j++){
 const point=k=>{let r=k%2?45:94;return [r*Math.sin(k*PI/5),r*Math.cos(k*PI/5),15.2]}
 facets.push(0,0,45,...point(j+1),...point(j))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(facets,3));g.computeVertexNormals()
 mesh(p,g,finish(0xffc631,43,.51))
 }else if(i===2){
 cyl(p,honey,0,-8,0,34,81,57);ball(p,honey,0,32,0,34)
 ring(p,honey,-47,56,7);ring(p,ruby,-28,51,4);ball(p,honey,0,-54,0,18)
 bow(p,0,66,4,1.1,ruby)
 }else if(i===3){
 const frost=finish(0xa6eaff,75,.64),ice=basic(0xe0fcff)
 for(let j=0;j<6;j++){
 const arm=group(p);arm.rotation.z=j*PI/3
 cyl(arm,frost,0,49,0,5,98,9,8)
 for(let k of [-1,1])for(let y of [38,67]){
 const x=y===38?28:19
 tube(arm,ice,[[0,y,0],[x*k*.5,y+10,0],[x*k,y+21,0]],4.8)
 ball(arm,frost,x*k,y+21,0,6)
 }
 mesh(arm,new T.OctahedronGeometry(12),ice,0,98,0)
 }
 mesh(p,new T.IcosahedronGeometry(23),frost)
 }else if(i===4){
 // Rounded front and back follow a heart contour with a recessed cleft.
 const shape=new T.Shape()
 shape.moveTo(0,48)
 shape.bezierCurveTo(38,119,119,68,91,3)
 shape.bezierCurveTo(76,-32,26,-64,0,-90)
 shape.bezierCurveTo(-26,-64,-76,-32,-91,3)
 shape.bezierCurveTo(-119,68,-38,119,0,48)
 const outline=shape.getSpacedPoints(96),pos=[],idx=[]
 for(let j=0;j<=36;j++){
 const a=(j/36-.5)*PI,k=Math.cos(a)
 for(let i=0;i<96;i++){
 const {x,y}=outline[i],q=j*96+i,r=j*96+(i+1)%96
 pos.push(x*k,y*k,49*Math.sin(a)*(1-.36*Math.exp(-x*x/530)*Math.max(0,y*k/50)))
 if(j<36)idx.push(q,q+96,r,r,q+96,r+96)
 }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
 mesh(p,g,new T.MeshPhongMaterial({color:rgb(0xff274e),emissive:rgb(0xba092e),emissiveIntensity:.56,specular:rgb(0xffaba4),shininess:36}))
 // Reflected highlight running around the raised edge of the left lobe.
 tube(p,basic(0xffc3bb),[[-75,35,24],[-69,48,25],[-59,57,26],[-47,61,27]],3.6)
 ball(p,sugar,-78,22,25,4)
 }else{
 // Keep the indexed room kit aligned until the Blender scarf can be mounted.
 for(let j=0;j<19;j++)group(p)
 }
}
