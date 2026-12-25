function disk(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function glow(c,x,y,r,col,a=1){
 if(a<=.001||r<=0)return
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.28,col+'74');g.addColorStop(1,col+'00');c.globalAlpha=clamp(a);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1
}
function flare(c,x,y,r){
 c.fillStyle='#fff9cd';c.beginPath();for(let i=0;i<8;i++){let a=i*PI/4,l=i%2?r*.14:r;c.lineTo(x+l*Math.cos(a),y+l*Math.sin(a))}c.fill()
}

const pet=(part='pet-head')=>world.motion(part),toy=id=>world.motion(id)
function gift(i){
 const text='✦　'+C.rewards[i]+'　✦'
 if(game.gifts.delete(i)){
 if($('notice').textContent===text)$('notice').classList.remove('show')
 chime([79,76,72],.08)
 }else{game.gifts.add(i);chime([72,76,79,84]);toast(text)}
 world.motion('gift-'+i)
}
function stocking(i){world.motion('sock-'+i);chime([67+i*2,74+i*2,79+i*2])}
function toggleTree(){C.lights=!C.lights;lightAt=time();chime(C.lights?[60,64,67,72]:[72,67,64,60]);syncHUD();if(editing)studio.save()}

function makeWorld(){
 const T=THREE,S=new T.Scene(),eye=new T.PerspectiveCamera(35,1.78,9,23500),root=$('world')
 const V=(...v)=>new T.Vector3(...v),rgb=c=>new T.Color(c).convertSRGBToLinear()
 let renderer
 try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})}
 catch(e){renderer=software3D(T);toast('当前浏览器已使用简化三维画面，开启图形加速可提升画质',4500)}
 renderer.outputEncoding=T.sRGBEncoding
 const screen=renderer.domElement
 root.prepend(screen);screen.id='viewport';screen.setAttribute('aria-label','三维圣诞客厅')
 S.background=rgb(0x100a08)
 S.fog=new T.Fog(rgb(0x200e07),5900,13400)
 const gold=0xe5a44e,red=0x9c0d20,pine=0x0b452c,cream=0xffedc8,black=0x1c1520,navy=0x122434
 let state=62582
 function rnd(){state=Math.imul(state,1664525)+1013904223|0;return (state>>>0)/4294967296}
 const place=(p,m,x=0,y=0,z=0)=>{m.position.set(x,y,z);p.add(m);return m}
 const group=(p,...a)=>place(p,new T.Group(),...a)
 const cache=new Map(),geo=new Map()
 function mat(col){
 if(col?.isMaterial)return col
 if(!cache.has(col))cache.set(col,new T.MeshPhongMaterial({color:rgb(col),specular:col===gold?0x91612a:0x100805,shininess:col===gold?41:19}))
 return cache.get(col)
 }
 const basic=col=>new T.MeshBasicMaterial({color:rgb(col),side:T.DoubleSide})
 function mesh(p,g,c,...a){let m=place(p,new T.Mesh(g,mat(c)),...a);m.receiveShadow=true;return m}
 const unit=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,10),pearl=new T.SphereGeometry(1,8,5),bead=new T.SphereGeometry(1,6,4)
 function cube(p,c,x,y,z,w,h,d){let m=mesh(p,unit,c,x,y,z);m.scale.set(w,h,d);return m}
 function ball(p,c,x,y,z,a,b=a,d=a){let m=mesh(p,a<10?bead:a<34?pearl:sphere,c,x,y,z);m.scale.set(a,b,d);return m}
 function cyl(p,c,x,y,z,r,h,r2=r,n=32){
 let k=r2/r+':'+n
 if(!geo.has(k))geo.set(k,new T.CylinderGeometry(1,r2/r,1,n))
 let m=mesh(p,geo.get(k),c,x,y,z);m.scale.set(r,h,r);return m
 }
 function ring(p,c,y,r,t=2){let m=mesh(p,new T.TorusGeometry(r,t,7,48),c,0,y);m.rotation.x=PI/2;return m}
 function face(p,c,x,y,z,w,h){return mesh(p,new T.PlaneGeometry(w,h),c,x,y,z)}
 function flat(p,...args){let m=face(p,...args);m.rotation.x=-PI/2;return m}
 function tube(p,c,points,r,n=16){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),n,r,7),c)}
 function texture(w,h,fn,lit=true,contextOptions){
 let el=document.createElement('canvas');el.width=w;el.height=h;fn(el.getContext('2d',contextOptions),w,h)
 let tex=new T.CanvasTexture(el);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
 let opts={map:tex,side:T.DoubleSide,transparent:true}
 return lit?new T.MeshLambertMaterial(opts):new T.MeshBasicMaterial(opts)
 }
 function surface(w,h,fn){
 let map=texture(w,h,fn).map;map.wrapS=map.wrapT=T.RepeatWrapping
 return new T.MeshPhongMaterial({map,shininess:18,specular:0x0b0704})
 }
 const ao=texture(128,128,c=>{let g=c.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,'#0c0300df');g.addColorStop(.58,'#1303007d');g.addColorStop(1,'#16060000');c.fillStyle=g;c.fillRect(0,0,128,128)},false)
 ao.depthWrite=false
 function shade(x,z,w,h,y=7,p=S){return flat(p,ao,x,y,z,w,h)}
 function label(str,bg,fg,width=512,size=45){return texture(width,100,c=>{c.fillStyle=bg;c.fillRect(0,0,width,100);c.fillStyle=fg;c.font='bold '+size+'px TimesDigits,HearthDigits,Georgia,SimSun,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(str,width/2,50,width-20)})}
 const shine=texture(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64);for(let [r,a] of [[0,1],[.075,.68],[.18,.32],[.42,.12],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)},false).map
 function halo(p,x,y,z,r,color=0xffa538,k=.72){
 const m=new T.SpriteMaterial({color:rgb(color),map:shine,transparent:true,opacity:k,blending:T.AdditiveBlending,depthWrite:false})
 let o=place(p,new T.Sprite(m),x,y,z);o.scale.set(r,r,1);return o
 }
 function light(p,x,y,z,col,int,d){return place(p,new T.PointLight(rgb(col),int,d,1.7),x,y,z)}
 function faced(p,c,x,y,z,r,d){let m=cyl(p,c,x,y,z,r,d);m.rotation.x=PI/2;return m}
 function bow(p,x,y,z,s,col=red){
 let b=group(p,x,y,z);b.scale.setScalar(s)
 for(let j of [-1,1]){
 let loop=group(b);loop.rotation.z=j*.3
 ball(loop,col,j*20,0,0,20,13,7);ball(loop,0x59050b,j*21,-.7,6,13,5,2)
 let tail=cube(b,col,j*13,-23,0,14,45,4);tail.rotation.z=.46*j
 }
 ball(b,col,0,0,7,10,11,8)
 return b
 }
 const touches=[],motions=new Map(),motionHandlers=new Map(),tick=[],edits=[]
 function bind(obj,id,name,offset=[0,0,0]){
 let ref={obj,id,name,offset:V(...offset)};obj.userData.hit=id;obj.name=id;touches.push(ref);return obj
 }
 function motion(id){
 let t=time()
 if((id==='lion'||id==='teddy')&&t-(motions.get(id)??-10)<.79)return
 if(id==='cat'||id.startsWith('pet-')){
 if(t-(motions.get('cat')??-10)>4.7)motions.set('wake',t)
 motions.set('cat',t)
 }
 motions.set(id,t)
 motionHandlers.get(id)?.(t)
 if(id.startsWith('pet-')){
 for(let key of ['pet-head','pet-body','pet-tail'])if(id!==key)motions.delete(key)
 chime({'pet-head':[74,78,81],'pet-body':[67,71,74],'pet-tail':[79,86,83]}[id],.13)
 }
 if(id==='cat')chime([62,69,74],.19)
 if(['cane','snow'].includes(id))chime([76,81,83,88])
 }
 const elapsed=(id,t)=>t-(motions.get(id)??-100)
 const api={T,S,eye,V,rgb,place,group,mesh,mat,basic,cube,cyl,ball,ring,flat,face,faced,tube,texture,surface,gold,red,pine,cream,black,navy,ao,shade,label,halo,light,bow,rnd,bind,touches,elapsed,tick,edits,renderer,
 onMotion:(id,fn)=>motionHandlers.set(id,fn)}
 // Local room dimensions in millimetres. +Z faces the visitor.
 const key=place(S,new T.DirectionalLight(rgb(0xffe5c5),.44),-1300,3580,2970)
 S.add(new T.HemisphereLight(rgb(0xffead4),rgb(0x995f53),.28))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 key.castShadow=true;key.shadow.mapSize.set(2048,2048)
 Object.assign(key.shadow.camera,{left:-3500,right:3500,top:3200,bottom:-3000,near:120,far:9100})
 key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00031;key.shadow.normalBias=2.2
 const interior=buildInterior(api)
 const tree=buildFestival(api)
 const hearth=buildHearth(api)
 const outdoors=buildOutdoors(api)
 const friends=winterFriends(api)
 const desk=interior.desk
 const toys=buildToys(api,desk)
 fitRoomKit(api)
 mountScarf(api)
 mountTinBox(api,toys)
 toys.mountLetter()
 tree.mountExtraPhotos()
 tree.mountPrints()
 tree.placeFrameDetails()
 mountOrnaments(api,tree)
 mountWinterVillage(api,outdoors.win)
 mountSleigh(api,outdoors)
 hearth.addSecondHand()
 toys.storybook.mount()
 warmInterior(api)
 const lens=createLens(api,desk,tree)
 const live=createLiveController(tree)
 api.onPhotoResize=i=>lens.fitPhoto(i)
 api.onPhotoTap=()=>live.hasVideo(album)&&!live.isPlaying(album)&&live.play(album,{force:true})
 api.onPhotoHold=()=>live.hasVideo(album)&&live.play(album,{force:true})
 desk.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.castShadow=true})
 // Batch identical static primitives while keeping moving assemblies independent.
 function batch(node,min=3){
 let bins=new Map()
 for(const m of node.children)if(m.isMesh&&!m.userData.hit&&(m.geometry.userData.blender||m.geometry===unit||m.geometry===sphere||m.geometry===pearl||m.geometry===bead||m.geometry.type==='CylinderGeometry')){
 if(m.material.transparent||m.userData.animated)continue
 let k=m.geometry.uuid+m.material.uuid;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(m)
 }
 for(let list of bins.values()){
 if(list.length<min)continue
 let base=list[0],b=new T.InstancedMesh(base.geometry,base.material,list.length)
 b.castShadow=list.some(m=>m.castShadow);b.receiveShadow=true
 list.forEach((m,i)=>{m.updateMatrix();b.setMatrixAt(i,m.matrix);node.remove(m)})
 node.add(b)
 }
 }
 if(!renderer.software){
 const collect=[];S.traverse(node=>{if(node.children.length>6&&!node.userData.dynamic)collect.push(node)})
 collect.forEach(m=>batch(m))
 }
 const entrance=makeEntrance(api,tree,lens)
 let last=-1,quality=-1,lastPhase='',lastShadows=-1,shadowUntil=0,shadowState=''
 renderer.shadowMap.autoUpdate=false
 function sync(){if(quality!==C.quality){quality=C.quality;lens.resize()}edits.forEach(fn=>fn());lens.labels()}
 function draw(){
 requestAnimationFrame(draw)
 if(playing&&musicTrack)syncLyrics()
 let now=time()
 if(phase==='intro')drawIntro(now)
 if(document.hidden||last>0&&lastPhase===phase&&phase!=='room'&&!(phase==='intro'&&introTime(now)>4.7))return
 let dt=now-last;if(dt<1/[30,55,60][C.quality]-.002)return;last=now;lastPhase=phase
 lens.update(now);if(phase==='intro')entrance.play(introTime(now));else entrance.reset()
 toys.update(now,Math.min(.14,dt))
 live.tick(now)
 for(let fn of tick)fn(now,Math.min(dt,.12))
 // Camera-only motion leaves all shadow casters in the same world positions.
 const token=[game.open,game.spin,game.hit,game.milk,game.eaten.size,game.gifts.size,motions.get('cat'),elapsed('cat',now)<4.7,game.unseal,!!game.unlock,cam==='box',C.photoOn,C.sign.on,C.ornament,C.ornamentMix].join('/')
 if(shadowState!==token){shadowState=token;shadowUntil=now+(elapsed('cat',now)<4.7?4.78:1.95)}
 if(lastShadows<0||((now<shadowUntil||game.spin)&&now-lastShadows>.08&&!lens.moving())){
 renderer.shadowMap.needsUpdate=true;lastShadows=now
 }
 renderer.render(S,eye)
 lens.post(now)
 }
 return {...lens,live,sync,resetEntrance:()=>{entrance.reset();lens.update(time())},run:draw,motion,clock(now){hearth.setTime(now);tree.clock(now)},scene:S,eye,friends,desk,toys,renderer}
}

