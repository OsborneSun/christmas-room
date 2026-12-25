// Hinged boards use the existing Blender book, with real scored card leaves inside.
function makePaperBook(a,S,shadow){
 const {T,V,mesh,cube,cyl,group,flat,cream,texture}=a
 const book=group(S,-5,4,17),page=group(book,0,21,0)
 book.scale.setScalar(1.09);page.name='cover'
 const contact=shadow(125,25,530,541)
 cube(book,0x631519,135,5,0,275,9,335);cube(book,cream,134,13,0,266,13,323)
 cube(page,0x771729,135,17,0,275,8,335);cube(page,cream,134,8,0,266,13,323)
 for(const p of [page,book])for(const y of [7,10,13])cube(p,0xc18e47,133,y+(p===book?6:0),162,267,.8,1)
 cyl(book,0x661617,0,9,0,10,335).rotation.x=PI/2

 function paper(w,h){
 const m=texture(w,h,()=>{},true,{willReadFrequently:true})
 m.transparent=false;m.alphaTest=.42
 m.emissiveMap=m.map;m.emissive.setRGB(.29,.26,.22)
 return m
 }
 const stock={cover:paper(810,993),left:paper(795,966),right:paper(795,966),
 sky:paper(1536,720),village:paper(1536,398),guest:paper(600,658),forest:paper(1536,298)}
 const cover=flat(page,stock.cover,135,21.55,0,270,331)
 const right=flat(book,stock.right,134,20.1,0,218,54)
 const left=flat(page,stock.left,134,.9,0,226,48);left.rotation.y=PI
 right.scale.set(265/218,322/54,1);left.scale.set(265/226,322/48,1)
 const sheets=[]
 // Keep these two mount points in the original Blender hierarchy. They now carry
 // the two independent wings of a single panoramic print.
 function leaf(key,side,width,depth,z,h,x=0,placeholder=null){
 const frame=group(book);frame.name=key+(side<0?'Left':'Right')
 frame.matrixAutoUpdate=false
 const card=mesh(frame,placeholder||new T.BufferGeometry(),stock[key])
 card.name='card-'+frame.name
 sheets.push({key,side,width,depth,z,h,x,frame,card})
 }
 leaf('sky',-1,211,52,-91,203,0,new T.PlaneGeometry(450,209))
 leaf('sky', 1,211,52,-91,203,0,new T.PlaneGeometry(484,146))

 // Trace the printed silhouette. Each sheet gets a front, back and a narrow
 // paper edge. Alpha cutouts preserve branches and transparent user artwork.
 function cut(s,canvas,rgba){
 const {width:w,height:h}=canvas
 const single=s.key==='guest',sign=s.side
 const u0=single?0:.5,du=single?1:.5*sign
 const extent=Math.hypot(s.width,s.depth),n=144
 const xyz=[],uv=[],idx=[]
 for(let i=0;i<=n;i++){
 const u=u0+du*i/n,x=clamp(Math.round(u*(w-1)),0,w-1)
 let y=0
 while(y<h&&rgba[4*(y*w+x)+3]<92)y++
 const top=Math.min(1,1-y/h+.013),px=sign*i/n*extent
 for(const z of [-.55,.55]){
 xyz.push(px,0,z,px,top*s.h,z)
 uv.push(u,0,u,top)
 }
 if(i){
 const j=i*4-4
 for(const [a,b] of [[0,1],[3,2],[1,3],[2,0]]){
 const ids=[j+a,j+b,j+4+b,j+a,j+4+b,j+4+a]
 idx.push(...(sign>0?ids:ids.reverse()))
 }
 }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 if(s.card.geometry.userData.cut)s.card.geometry.dispose()
 g.userData.cut=true;s.card.geometry=g
 }
 let revision=0,previous=[],pending=Promise.resolve()
 function paint(key,img=null){
 const map=stock[key].map,canvas=map.image,c=canvas.getContext('2d')
 c.save();c.clearRect(0,0,canvas.width,canvas.height)
 paintStory(c,key,img)
 c.restore();map.needsUpdate=true
 const parts=sheets.filter(s=>s.key===key)
 if(parts.length){
 const pixels=c.getImageData(0,0,canvas.width,canvas.height).data
 for(const s of parts)cut(s,canvas,pixels)
 }
 a.renderer.shadowMap.needsUpdate=true
 }
 function refreshPaper(){
 const state=[C.popup,C.book,C.page]
 if(state.every((item,i)=>item===previous[i]))return
 previous=state
 const token=++revision
 pending=Promise.all(Object.keys(stock).map(async key=>{
 const src=C.popup[key]?.image
 if(!src){paint(key);return}
 const img=new Image();img.src=src
 try{await img.decode()}catch{
 if(revision===token)paint(key)
 return
 }
 if(revision===token)paint(key,img)
 }))
 }
 function mount(){
 // A narrow linen gutter covers the binding; it follows each leaf as the book turns.
 const seam=paper(48,128)
 const c=seam.map.image.getContext('2d'),g=c.createLinearGradient(0,0,48,0)
 g.addColorStop(0,'#d9b988');g.addColorStop(1,'#fff0c9');c.fillStyle=g;c.fillRect(0,0,48,128)
 const snowy=c.createLinearGradient(0,0,48,0)
 snowy.addColorStop(0,'#dbcdaa');snowy.addColorStop(1,'#fff8e7')
 c.fillStyle=snowy;c.fillRect(0,0,48,85)
 flat(book,seam,6,20.5,0,12,321)
 const strip=flat(page,seam,6,.45,0,12,321);strip.rotation.y=PI
 const ribbon=texture(48,96,c=>{c.fillStyle='#8e1426';c.beginPath();c.moveTo(0,0);c.lineTo(48,0);c.lineTo(48,95);c.lineTo(24,74);c.lineTo(0,95);c.fill()})
 flat(book,ribbon,37,10,176,16,34)
 for(const side of [-1,1])leaf('village',side,226,44,-40,119)
 leaf('guest',1,137,30,5,151,7)
 for(const side of [-1,1])leaf('forest',side,237,37,53,93)
 a.edits.push(refreshPaper);refreshPaper();pose(0)
 }

 // Both anchors live on the page surface. The central crease follows the
 // bisector of the covers and stays perpendicular to both oblique score lines.
 // Its length and the width of each wing never change during a turn.
 const across=V(),up=V(),normal=V()
 function pose(angle){
 page.rotation.z=angle
 const cosine=Math.cos(angle/2),sine=Math.sin(angle/2)
 contact.position.x=125*cosine*cosine;contact.scale.x=1+.49*sine*sine
 for(const {frame,side,width,depth,z,x} of sheets){
 frame.visible=angle>.009
 if(!frame.visible)continue
 if(side===1)across.set(width,0,-depth)
 else across.set(-width*Math.cos(angle),-width*Math.sin(angle),depth)
 across.normalize()
 up.set(depth*cosine,depth*sine,width*cosine).normalize()
 normal.crossVectors(across,up).normalize()
 frame.matrix.makeBasis(across,up,normal).setPosition(x,21,z)
 frame.matrixWorldNeedsUpdate=true
 }
 }
 let progress=0
 function step(dt){
 const p=clamp(progress+(game.open?1:-1)*dt/1.28)
 if(p===progress)return
 progress=p
 // The last part of the turn lifts most of the paper; give it extra time.
 pose(PI*(1-Math.pow(1-p,2.55)*(1+1.17*p)))
 if(p===0||p===1)a.renderer.shadowMap.needsUpdate=true
 if(p===1&&bookClueAvailable())syncHUD()
 }
 return {book,page,step,mount,stock,sheets,get progress(){return progress},get ready(){return pending}}
}
