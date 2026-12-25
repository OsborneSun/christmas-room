
function createLens(api,desk,tree){
 const {T,S,V,eye,touches,renderer}=api,canvas=renderer.domElement
 const ray=new T.Raycaster(),ndc=new T.Vector2(),V3=v=>V(...v)
 S.updateMatrixWorld(true)
 const worldPoint=(obj,v=[0,0,0])=>obj.localToWorld(V3(v))
 const local=v=>worldPoint(desk,v)
 const byId=new Map(touches.map(o=>[o.id,o]))
 const view=(eye,aim,fov)=>({eye,aim,fov})
 const pose=(e,d,f)=>view(V3(e),V3(d),f)
 let ratio=1,shift=0,fromName='room',arc=null,after=null,frames=[],started=0,tracking=null,hover=null,hoverPos=null,panning=false
 function tinView(){
  // Leave room below the heart for the password field and the lyric line on short phones.
  const lift=clamp((342/innerHeight-.425)*645,0,132)
  const prompt=portrait?
   view(local([454,1005,1300]),local([422,-29-lift,480+lift]),Math.max(39,Math.atan(188/1260/ratio)*360/PI)):
   view(local([328,1125,1400]),local([222,46,456]),Math.max(22.7,Math.atan(406/1370/ratio)*360/PI))
  if(!game.unlock)return prompt
  const open=view(local([470,886,1519]),local([423,85,475]),
   Math.max(innerHeight<600?32:29.4,Math.atan(192/1320/ratio)*360/PI))
  if(modal!=='unlocking')return open
  // Keep the aim on the pin through the arc, then track the key as it comes towards us.
  const t=world.toys.tin.elapsed
  const near=view(local([82,298,1135]),local([442,37,616]),
   Math.max(16.8,Math.atan(109/648/ratio)*360/PI))
  const start=t<1?prompt:near,end=t<1?near:open
  const w=t<1?smooth(t/.91):smooth((t-2.34)/1.21)
  const p=view(start.eye.clone().lerp(end.eye,w),start.aim.clone().lerp(end.aim,w),lerp(start.fov,end.fov,w))
  if(t>2.34)p.aim.add(local([26,0,74]).sub(local([0,0,0])).multiplyScalar(4*w*(1-w)))
  return p
 }
 // The table, book and box are composed in the exact local coordinates of the furniture.
 function preset(k){
 const tight=Math.min(1,ratio/1.6)
 switch(k){
 // Keep the leftmost hanging photo and the cat on the red cushion in the portrait frame.
 case 'room':return pose([0,1475,5690],[portrait?-545:0,1190,0],portrait?Math.max(39,Math.atan(.241/ratio)*360/PI):Math.min(51,36.7/Math.pow(tight,.62)))
 case 'frame':{
 const {frame}=tree,aim=worldPoint(frame,[0,28,24]),distance=1760
 const halfHeight=Math.max(630,715/ratio)
 return view(aim.clone().add(V(0,0,distance)),aim,Math.atan(halfHeight/(distance-50))*360/PI)
 }
 case 'sign':return pose([-423,892,2020],[-423,640,1220],Math.max(58,Math.atan(333/665/ratio)*360/PI))
 case 'cat':return pose([674,591,1800],[321,292,454],Math.max(35.8,Math.atan(525/1490/ratio)*360/PI))
 case 'window':return portrait?pose([2164,1550,1320],[2164,1500,-650],Math.max(49,Math.atan(500/1970/ratio)*360/PI)):pose([2164,1450,815],[2164,1450,-650],Math.max(35,Math.atan(703/1465/ratio)*360/PI))
 case 'table':return view(local([12,1410,2075]),local([0,200,170]),portrait?49:Math.min(40,28.9/Math.pow(tight,.68)))
 case 'spread':return view(local([-5,755,889]),local([-5,80,12]),Math.max(28,Math.atan(400/1100/ratio)*360/PI))
 case 'box':return tinView()
 case 'photo':{
 let item=tree.photos[album],card=item.p,p=worldPoint(card)
 const w=item.w||151,h=item.h||179,tilt=Math.abs(card.rotation.z)
 const halfW=(w*Math.cos(tilt)+h*Math.sin(tilt))/2
 const halfH=(h*Math.cos(tilt)+w*Math.sin(tilt))/2
 const needH=Math.max(portrait?138:134,halfH*1.48,Math.max(100,halfW*1.28)/ratio)
 return view(worldPoint(card,[0,0,359]),p,Math.atan(needH/359)*360/PI)}
 default:return preset('room')
 }
 }
 function copy(p){return view(p.eye.clone(),p.aim.clone(),p.fov)}
 let current=preset('room'),overview=null,tableView=null
 let inset=0,roomInset=0
 function measureLyricInset(){
  if(!lyricSpace)return 0
  // Project the outside of the lower branches at the default room pose.
  // Only widen the frame where the left margin would run into the tree.
  const home=preset('room'),camera=new T.PerspectiveCamera(home.fov,ratio,9,23500)
  camera.position.copy(home.eye);camera.lookAt(home.aim);camera.updateMatrixWorld()
  const edge=(V(-1790,890,520).project(camera).x+1)*.5
  const needed=(lyricSpace/innerWidth-edge)/(1-edge)
  return needed<.015?0:Math.min(.32,needed)
 }
 const targetInset=()=>phase==='room'&&fromName==='room'&&musicTrack&&immersiveLyrics?roomInset:0
 // Store the physical viewpoint as well as its look direction after a manual pan.
 function snapshot(){
 let p=copy(current)
 if(shift){
 p.eye.copy(eye.position)
 p.aim.copy(eye.getWorldDirection(V())).multiplyScalar(current.aim.distanceTo(current.eye)).add(p.eye)
 }
 return p
 }
 const apply=()=>{
 eye.position.copy(current.eye);eye.fov=current.fov
 eye.lookAt(current.aim)
 if(shift&&['table','room'].includes(fromName)){
 eye.rotateOnWorldAxis(V(0,1,0),-shift)
 eye.translateX(shift*(fromName==='room'?745:196))
 }
 // Expand the field of view uniformly while keeping the right edge fixed.
 // Ray casting and the projected interaction markers use the same matrix.
 if(inset)eye.fov=2*Math.atan(Math.tan(current.fov*PI/360)/(1-inset))*180/PI
 eye.updateProjectionMatrix()
 if(inset){
  eye.projectionMatrix.elements[8]-=inset
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
 }
 eye.updateMatrixWorld()
 }
 // Use more of the existing pixel budget for close-up type on high-DPI phones.
 function resolution(k){
 const reading=['sign','photo','box','spread','frame'].includes(k)
 const base=[.76,1,1.35][C.quality]*Math.min(devicePixelRatio,1.55)
 const res=reading?Math.max(base,Math.min(devicePixelRatio,1.8)):base
 const q=Math.min(res,Math.sqrt([900000,2150000,3750000][C.quality]/innerWidth/innerHeight))
 if(renderer.getPixelRatio?.()!==q)renderer.setPixelRatio(q)
 }
 function resize(){
 let w=innerWidth,h=innerHeight
 ratio=w/h;eye.aspect=ratio
 roomInset=measureLyricInset();inset=targetInset()
 resolution(fromName);renderer.setSize(w,h,false)
 overview=null;tableView=null;shift=0;current=preset(fromName);arc=null;frames=[];apply()
 if(after){let cb=after;after=null;cb()}
 }
 function segment(target,seconds,type,restore=null){
 const start=snapshot();shift=0
 arc={start,end:target,seconds,type,restore};started=time()
 }
 function focus(k,callback){
 if(!renderer.software)resolution(k)
 let prev=fromName;fromName=k;after=callback;frames=[];tracking=null;hover=null;canvas.style.cursor='';html('points','')
 if((k==='room'&&phase!=='room')||!lastDraw){overview=tableView=null;current=preset(k);shift=0;arc=null;apply();return}
 if(prev==='room'&&k!=='room'){
 overview=arc?null:{view:snapshot(),base:copy(current),shift}
 tableView=null
 }
 if(prev==='table'&&(k==='box'||k==='spread'||k==='window'))tableView=arc?null:{view:snapshot(),base:copy(current),shift}
 const saved=k==='room'?overview:k==='table'&&(prev==='box'||prev==='spread'||prev==='window')?tableView:null
 if(k==='box'&&prev==='room'){frames.push([preset('box'),.87,'close']);segment(preset('table'),1.32,'desk')}
 else if(k==='room'&&prev==='box'){frames.push([saved?.view||preset('room'),1.3,'desk',saved]);segment(preset('table'),.74,'close')}
 else{
 let tableShot=(prev==='room'&&k==='table')||(prev==='table'&&k==='room')
 let length=prev==='box'&&k==='table'&&game.unlock?1.45:tableShot?1.56:k==='window'||prev==='window'?.82:k==='photo'&&prev==='photo'?.72:prev===k&&k!=='photo'?.42:1.02
 segment(saved?.view||preset(k),length,tableShot?'desk':k==='photo'&&prev==='photo'?'album':'normal')
 if(saved)arc.restore=saved
 }
 }
 let lastDraw=0
 function update(t){
 const target=targetInset()
 if(inset!==target){
  const ease=1-Math.exp(-Math.max(0,t-lastDraw)*9)
  inset=phase!=='room'||Math.abs(target-inset)<.0003||matchMedia('(prefers-reduced-motion: reduce)').matches?target:lerp(inset,target,ease)
 }
 lastDraw=t
 if(arc){
 let {start,end,seconds,type}=arc
 let d=clamp((t-started)/seconds),u=d*d*d*(d*(6*d-15)+10),b=4*u*(1-u)
 current.eye.lerpVectors(start.eye,end.eye,u);current.aim.lerpVectors(start.aim,end.aim,u)
 current.fov=lerp(start.fov,end.fov,u)
 if(type==='desk'){
 current.eye.y+=b*143;current.eye.x+=b*133
 // Turn into the table early to hold the book above the lower frame edge.
 current.aim.x+=b*210;current.aim.y-=b*173
 }else if(type==='album')current.eye.z+=b*266
 else current.eye.y+=b*30
 if(d>=1){
 if(arc.restore){current=copy(arc.restore.base);shift=arc.restore.shift}
 arc=null
 if(frames.length)segment(...frames.shift())
 else if(after){let cb=after;after=null;cb()}
 }
 }
 if(!arc&&fromName==='box')current=tinView()
 apply()
 if(cam==='window'&&!arc){
 const u=clamp((api.elapsed('bell',t)-1)/7),weight=Math.sin(PI*u)**2
 eye.position.x+=105*Math.sin(2*PI*u)*weight
 eye.position.z-=88*weight
 eye.lookAt(current.aim)
 eye.updateMatrixWorld()
 }
 }
 const isShown=obj=>{while(obj){if(!obj.visible)return false;obj=obj.parent}return true}
 function alias(id){
 if(cam==='box'){
 if(modal==='inspectTin')return id==='box'?'openTin':null
 if(modal==='inBox'&&id==='unfold')return 'pickupEnvelope'
 if(modal==='inspectEnv'&&id==='unfold')return 'stay'
 if(['unlocking','liftTin','lowerTin','putTinAway','pickup','unsealing','closing'].includes(modal))return 'stay'
 if(id==='box'||id==='unfold')return isBoxStage()?'back':'stay'
 return null
 }
 if((cam==='photo'&&id==='photo-'+album)||(['frame','sign'].includes(cam)&&id===cam))return 'stay'
 if(cam==='room'){
 if(C.ornament==='mix'&&id.startsWith('photo-'))return null
 if(id.startsWith('pet-'))return 'cat'
 if(id==='unfold')return 'go-13'
 const specials={nut:'go-19',book:'go-12',carousel:'go-18',box:'go-13'}
 return specials[id]||(/^(milk|cookie-)/.test(id)?'table':id)
 }
 if(cam==='table')return /^(carousel|book|nut|box|milk|cookie-)/.test(id)?id:null
 if(cam==='spread')return id==='book'?'book':null
 if(cam==='cat')return id.startsWith('pet-')?id:id==='cat'?'stay':null
 return null
 }
 function project(obj,v){
 let pos=worldPoint(obj,v).project(eye)
 return {x:(1+pos.x)*innerWidth/2,y:(1-pos.y)*innerHeight/2,z:pos.z}
 }
 function coords(id){
 let r=byId.get(id);if(!r||!isShown(r.obj))return null
 return project(r.obj,r.offset.toArray())
 }
 let picks=[]
 function labels(){
 picks=[]
 S.traverse(obj=>{
 if(!obj.isMesh||obj.material===api.ao||obj.material?.blending===T.AdditiveBlending)return
 let q=obj;while(q&&!q.userData.hit)q=q.parent
 if(q){obj.userData.action=q.userData.hit;picks.push(obj)}
 })
 }
 const panelBlocks=()=>modal&&!(cam==='box'&&(modal==='lock'||isBoxStage()))
 function pick(x,y){
 if(arc||phase!=='room'||panelBlocks())return null
 // Include the narrow gaps between the points of the star.
 if(cam==='room'){
 const s=coords('star')
 if(s&&Math.hypot(x-s.x,y-s.y)<Math.max(21,innerHeight*.035))
 return {action:'star',id:'star',name:byId.get('star').name}
 }
 ndc.set(x/innerWidth*2-1,1-y/innerHeight*2)
 ray.setFromCamera(ndc,eye)
 for(let r of ray.intersectObjects(picks,false)){
 let o=r.object,id=o.userData.petZones?.[r.faceIndex]||o.userData.action
 if(!isShown(o))continue
 if(modal==='inspectTin'&&!o.userData.tinShell)continue
 let action=alias(id)
 if(!action)continue
 if(cam==='box'&&modal==='private'&&['front','back'].includes(o.userData.print))action='turnCard'
 return {action,id,name:byId.get(id)?.name}
 }
 if(modal!=='inspectTin'&&(portrait||matchMedia('(pointer:coarse)').matches)){
 let near=null,min=20
 for(let r of touches){
 let action=alias(r.id),q=coords(r.id);if(!q||!action||q.z>1)continue
 let d=Math.hypot(q.x-x,q.y-y);if(d<min){near={action,id:r.id,name:r.name};min=d}
 }return near
 }
 return null
 }
 function perform(action,e){
 if(!action)return
 menu='';hover=null;startSound()
 handle(action,e);if(!modal)syncHUD()
 }
 function aimObject(id){
 let c=coords(id);if(!c||cam!=='table')return
 let o=byId.get(id),loc=worldPoint(o.obj,o.offset.toArray()),base=preset('table')
 let aimed=base.aim.clone();if(id!=='book'){aimed.x=loc.x;aimed.z=loc.z}
 segment(view(base.eye,aimed,base.fov),.48,'close')
 }
 let holdTimer=0,holdFired=false
 function clearHold(){if(holdTimer){clearTimeout(holdTimer);holdTimer=0}}
 canvas.addEventListener('pointerdown',e=>{
 if(phase!=='room'||panelBlocks()||arc||tracking)return
 const hit=pick(e.clientX,e.clientY)
 tracking={x:e.clientX,y:e.clientY,prevX:e.clientX,prevY:e.clientY,hit,fire:C.fire,start:shift,pointer:e.pointerId}
 panning=false;holdFired=false;clearHold()
 if(cam==='photo'&&hit?.action==='stay'){
  holdTimer=setTimeout(()=>{holdTimer=0;if(tracking&&!panning&&cam==='photo'){holdFired=true;api.onPhotoHold?.()}},220)
 }
 canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
 if(!tracking){if(e.pointerType==='mouse')hoverPos=[e.clientX,e.clientY];return}
 if(tracking.pointer!==e.pointerId)return
 let dx=tracking.x-e.clientX,dy=tracking.y-e.clientY
 if(Math.hypot(dx,dy)<6&&!panning)return
 panning=true;hover=null;clearHold()
 if(cam==='box'&&modal==='inspectTin'){
  showTinButton()
  world.toys.tin.drag(e.clientX-tracking.prevX,e.clientY-tracking.prevY)
  canvas.style.cursor='grabbing'
 }else if(cam==='box'&&modal==='inspectEnv'){
  hideLetterTip()
  world.toys.stationery.dragEnvelope(e.clientX-tracking.prevX,e.clientY-tracking.prevY)
  canvas.style.cursor='grabbing'
 }else if(cam==='box'&&modal==='private'){
  hideLetterTip()
  world.toys.stationery.dragCard(e.clientX-tracking.prevX,e.clientY-tracking.prevY)
  canvas.style.cursor='grabbing'
 }else if(tracking.hit?.action==='fire'&&Math.abs(dy)>Math.abs(dx)*.7){
 if(mixPanel){mixPanel=false;syncHUD()}
 C.fire=clamp(Math.round(tracking.fire+dy*180/innerHeight),0,100)
 if($('fireSlider')){$('fireSlider').value=C.fire;$('fireVal').textContent=C.fire+'%'}

 }else if(['table','room'].includes(cam)){
 const cap=portrait?(cam==='room'?.48:.36):.096
 shift=clamp(tracking.start+dx/innerHeight*.7,portrait&&cam==='room'?-.28:-cap,cap)
 }
 tracking.prevX=e.clientX;tracking.prevY=e.clientY
 })
 canvas.addEventListener('pointerup',e=>{
 if(!tracking||e.pointerId!==tracking.pointer)return
 let hit=tracking.hit;tracking=null;clearHold()
 if(panning){
  if(cam==='box'&&modal==='inspectTin')canvas.style.cursor='grab'
  if(cam==='box'&&(modal==='inspectEnv'||modal==='private')){world.toys.stationery.endDrag();canvas.style.cursor='grab'}
  if(hit?.action==='fire'&&editing)studio.save()
  return
 }
 if(trackMenuOpen){closeTrackMenu();return}
 if(cam==='photo'&&world?.live?.isMenuOpen()){world.live.closeMenu();return}
 if(hit){
  if(hit.action!=='stay')perform(hit.action,e)
  else if(cam==='photo'&&!holdFired)api.onPhotoTap?.()
 }
 else if(cam==='window')camera(backView())
 else if(cam==='box'&&isBoxStage()){if(modal!=='closing')dismiss()}
 else if(cam!=='room'){
 if(modal){game.unseal=0;dismiss(true)}
 camera('room')
 }
 else if(cam==='room'&&(menu||mixPanel)){menu='';mixPanel=false;syncHUD()}
 })
 canvas.addEventListener('pointercancel',e=>{
  if(tracking?.pointer!==e.pointerId)return
  tracking=null;clearHold();world?.toys?.stationery?.endDrag()
  if(modal==='inspectTin')canvas.style.cursor='grab'
 })
 canvas.addEventListener('pointerleave',()=>{hoverPos=null;hover=null;})
 let prevHud='',hoverTime=0
 function post(t){
 $('app').classList.toggle('travelling',!!arc)
 if(hoverPos&&!tracking&&!arc&&t-hoverTime>.044){
 let [x,y]=hoverPos;hoverPos=null;hoverTime=t
 let hit=pick(x,y)
 canvas.style.cursor=hit?.action==='fire'?'ns-resize':(hit?.action==='openTin'||(cam==='box'&&(modal==='inspectEnv'||modal==='private')&&(hit?.action==='stay'||hit?.action==='turnCard')))?'grab':(hit&&(hit.action!=='stay'||(cam==='photo'&&world?.live?.hasVideo(album))))?'pointer':portrait?'grab':'default'
 }
 let sig=[cam,hints,shift,Math.round(inset*innerWidth),!!arc,modal,phase,innerWidth,innerHeight,game.eaten.size,C.photoOn,C.sign.on,C.ornament].join('/')
 if(sig===prevHud)return
 prevHud=sig
 let out=''
 if(hints&&!arc&&!modal&&phase==='room'){
 const seen=new Set()
 for(let item of touches){
 let action=alias(item.id),c=coords(item.id);if(!action||action==='stay'||!c||c.z>=1||c.x<8||c.x>innerWidth-8||seen.has(action))continue
 seen.add(action)
 out+=`<button class="pin" data-go="${action}" aria-label="${esc(item.name)}" style="left:${c.x}px;top:${c.y}px"></button>`
 }}
 html('points',out)
 }
 function fitPhoto(index){
 if(fromName==='photo'&&album===index&&!arc)segment(preset('photo'),.35,'normal')
 }
 return {resize,focus,fitPhoto,labels,post,update,pick,coords,home:()=>preset('room'),aimObject,moving:()=>!!arc}
}

