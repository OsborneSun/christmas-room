
function buildOutdoors(a){
 const {T,S,V,rgb,place,group,mesh,mat,basic,cube,cyl,ball,ring,flat,face,faced,tube,texture,surface,gold,red,pine,cream,black,navy,ao,shade,label,halo,light,bow,rnd,bind,touches,elapsed,tick,edits,wood,walnut,dark,garland}=a
 const win=group(S,2164,0,-650);win.name='window'
 const skyMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{u:{value:0},on:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;uniform float u,on;
 void main(){
 vec3 col=mix(vec3(.012,.025,.082),vec3(.028,.091,.174),.55+.42*cos(v.y*10.));
 for(int i=0;i<2;i++){
 float n=float(i);
 float x=(v.x-.58)*30.+.28*sin(u*.26)+.3*n;
 float ribbon=.545+.043*sin(.88*x+u*.16)+.021*sin(1.81*x-.35*u)+n*.031;
 float y=v.y-ribbon;
 float f=smoothstep(-.019,.012,y)*exp(-max(0.,y)*20.);
 float streak=.79+.072*sin(42.*x+2.*y+u)+.051*cos(131.*x-u*1.17)+.09*sin(6.*x+u*.6);
 col+=mix(vec3(.006,.478,.346),vec3(.033,.174,.445),smoothstep(.0,.074,y))*f*streak*on*(1.-.42*n);
 }
 gl_FragColor=vec4(col,1.);}`})
 face(win,skyMat,0,1750,-6500,14400,11000)
 // The arched transom is fixed. Both casements swing into the night.
 const glass=new T.MeshBasicMaterial({color:0x275397,transparent:true,opacity:.035,side:T.DoubleSide,depthWrite:false})
 const panes=[]
 for(let j of [-1,1]){
 cube(win,walnut,j*653,1435,0,85,1470,96)
 let panel=group(win,j*610,0,15);panel.name='casement'+j;panes.push(panel)
 face(panel,glass,-305*j,1434,0,604,1322)
 for(let x of [13,297,597])cube(panel,wood,-x*j,1434,0,26,1325,49)
 for(let y of [786,1109,1434,1759,2084])cube(panel,wood,-305*j,y,0,610,26,53)
 for(let y of [912,1990])cyl(panel,gold,0,y,25,9,80)
 for(let y of [1330,1402])ball(panel,gold,-597*j,y,28,11)
 tube(panel,gold,[[-597*j,1330,28],[-597*j,1340,55],[-597*j,1392,55],[-597*j,1402,28]],6)
 }
 cube(win,walnut,0,2112,7,1320,30,68)
 cube(win,walnut,0,720,21,1480,94,298);cube(win,gold,0,761,141,1448,7,26)
 for(let r of [661,695,710]){
 let arch=mesh(win,new T.TorusGeometry(r,r===661?34:12,12,64,PI),r===695?gold:walnut,0,2088,6)
 }
 for(let j=0;j<5;j++){
 let ang=(j+1)*PI/6
 tube(win,wood,[[0,2101,0],[323*Math.cos(ang),2100+323*Math.sin(ang),0],[650*Math.cos(ang),2100+650*Math.sin(ang),0]],12)
 }
 let rod=cyl(win,gold,0,2808,167,10,1760);rod.rotation.z=PI/2
 for(let j of [-1,1]){
 ball(win,gold,j*892,2808,167,28)
 // Pleated fabric mesh, gathered near the sill.
 let g=new T.PlaneGeometry(1,1,68,42),p=g.attributes.position
 for(let i=0;i<p.count;i++){
 let u=p.getX(i)+.5,v=p.getY(i)+.5,k=Math.sin(Math.pow(v,.69)*PI)
 let gather=Math.exp(-((v-.31)**2)/.019)
 p.setXYZ(i,j*(689+63*k-121*v+(u-.5)*(355+94*v-253*gather)),18+v*2770+(1-v)*Math.sin(u*34)*16,162+(1-.72*gather)*(Math.sin(u*39)*43+Math.sin(u*17+v*3)*18)+k*39)
 }
 g.computeVertexNormals()
 let fabric=new T.MeshPhongMaterial({side:T.DoubleSide,color:rgb(0x871328),specular:0x60170c,shininess:12})
 mesh(win,g,fabric).castShadow=true
 for(let k of [-1,0,1])tube(win,gold,[[j*625,851+12*k,167],[j*708,846+12*k,237],[j*786,907+12*k,147]],8)
 cyl(win,gold,j*744,755,248,7,176,26)
 }
 let bells=bind(group(win,0,2710,129),'bell','敲响双铃，打开窗看雪橇和烟花',[125,-210,0])
 bow(bells,0,-5,24,3.3)
 let swing=[]
 for(let j of [-1,1]){
 let b=group(bells);b.name='chime'+j;swing.push(b)
 cyl(b,gold,0,-88,0,6,176);ball(b,gold,0,-194,0,76)
 cyl(b,gold,0,-257,0,73,137,118);ring(b,0xffc666,-322,119,13);ball(b,gold,0,-337,0,36)
 }
 let wreath=group(win,0,1618,98);wreath.name="wreath"
 garland(wreath,Array.from({length:33},(_,i)=>[186*Math.cos(i*PI/16),186*Math.sin(i*PI/16),0]),118,.82)
 bow(wreath,0,149,97,1.95)
 light(win,0,1985,267,0x729dde,.57,1660)
 // Preserve room kit slots until fitRoomKit finishes.
 const firstBank=win.children.length
 const winterPine=[basic(0x132d47),basic(0x1b3450)],snowCap=[basic(0x355779),basic(0x365675)]
 for(let j=0;j<57;j++){
 const x=(rnd()-.5)*5306,z=-1809-rnd()*1790,h=315+rnd()*506,k=+(z<-2730)
 for(let i=0;i<5;i++){
 const r=(.244-.038*i)*h,y=135+h*(.31+.15*i)
 cyl(win,winterPine[k],x,y,z,1,h*.374,r,10)
 cyl(win,snowCap[k],x,y+h*.044,z,1,h*.322,r*.96,10)
 }
 }
 for(let j of [-1,0,1])ball(win,basic(j?0x294568:0x1c3354),j*1550,-84,j?-2450:-2070,1930,j?453:375,630)
 a.oldBanks=win.children.slice(firstBank)
 let snowGeo=new T.BufferGeometry(),flakes=new Float32Array(4200)
 for(let i=0;i<flakes.length;i+=3){flakes[i]=rnd()*4472-2236;flakes[i+1]=rnd()*3510;flakes[i+2]=-129-rnd()*3150}
 snowGeo.setAttribute('position',new T.BufferAttribute(flakes,3))
 const dotMap=texture(32,32,c=>disk(c,16,16,15,'#fff'),false).map
 place(win,new T.Points(snowGeo,new T.PointsMaterial({size:27,map:dotMap,transparent:true,opacity:.79,depthWrite:false,color:0xe0eeff})))
 // The Blender-sculpted Santa, Victorian sleigh and articulated reindeer mount after fitRoomKit.
 const sleigh=group(win),deer=[]
 sleigh.name='sleigh'
 const sleighState={sleigh,deer,wave:null,lights:[]}
 const fws=[]
 const sparks=texture(32,32,c=>{glow(c,16,16,16,'#ffffff');disk(c,16,16,3,'#fff')},false).map
 for(let i=0;i<8;i++){
 let p=new T.BufferGeometry(),pos=[]
 for(let j=0;j<103;j++){let v=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(207+rnd()*193)
 pos.push(0,0,0,v.x,v.y,v.z)}
 p.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 let mat=new T.LineBasicMaterial({color:[0xffd475,0xfa668e,0x81d6ff][i%3],transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const obj=place(win,new T.LineSegments(p,mat),[-380,510,-155,-639,477,-300,638,-13][i],[1810,1540,2125,1200,1955,1710,1196,2060][i],-1410)
 const tips=new T.BufferGeometry()
 tips.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(pos.length/2),3))
 const ends=place(obj,new T.Points(tips,new T.PointsMaterial({color:mat.color,map:sparks,size:105,transparent:true,depthWrite:false,blending:T.AdditiveBlending})))
 ends.frustumCulled=obj.frustumCulled=false
 fws.push({obj,pos,ends,flash:halo(obj,0,0,0,1130,0xffcabe),sounded:false})
 }
 tick.push((t,dt)=>{
 skyMat.uniforms.u.value=t;skyMat.uniforms.on.value=lerp(skyMat.uniforms.on.value,+C.aurora,clamp(dt*4))
 for(let i=0;i<flakes.length;i+=3){flakes[i+1]-=dt*(33+i%156);if(flakes[i+1]<0)flakes[i+1]=3500;flakes[i]+=dt*15*Math.sin(i+t)}
 snowGeo.attributes.position.needsUpdate=true
 const d=elapsed('bell',t),playing=cam==='window'
 swing.forEach((b,i)=>b.rotation.z=(i?1:-1)*(.49+.48*Math.sin(9*d+i)*clamp(1-d/2)))
 // The wreath clears the casements before they move. A single clock handles replay and cancellation.
 const lift=playing?smooth((d-.12)/.71)*smooth((9.26-d)/.67):0
 wreath.position.y=1618+658*lift
 const open=playing?smooth((d-.67)/1.06)*smooth((8.7-d)/.94):0
 panes.forEach((p,i)=>p.rotation.y=(i?-1:1)*open*1.68)
 const progress=clamp((d-1.48)/6.04)
 sleigh.visible=playing&&progress>0&&progress<1
 if(sleigh.visible){
 sleigh.position.set(lerp(-1930,1210,progress),1140+458*progress+78*Math.sin(progress*PI)+14*Math.sin(5*d),-818)
 sleigh.rotation.z=.105+.03*Math.cos(d*3)
 sleigh.scale.setScalar(1.12)
 if(sleighState.wave)sleighState.wave.rotation.z=.18+.38*Math.cos(8.5*d)
 deer.forEach(({p,legs},i)=>{
 p.rotation.z=.07*Math.cos(d*7+i);p.position.y=14*i+8*Math.sin(d*7+i)
 for(const {leg,k,j} of legs)leg.rotation.z=k*j*.52*Math.cos(d*7+i+.55*j)
 })
 }
 if(playing&&d>=9.28)camera(backView())
 for(let [i,{obj,pos,ends,flash}] of fws.entries()){
 let f=d-1.61-i*.68
 obj.visible=playing&&f>=0&&f<1.58
 if(!obj.visible){fws[i].sounded=false;continue}
 if(!fws[i].sounded){boom();fws[i].sounded=true}
 let v=obj.geometry.attributes.position;let r=1-Math.exp(-f*2.8),l=Math.max(.06,.34-f*.25)
 for(let j=0;j<pos.length;j+=6){
 v.setXYZ(j/3,pos[j+3]*r*(1-l),pos[j+4]*r*(1-l)-66*f*f,pos[j+5]*r*(1-l))
 v.setXYZ(j/3+1,pos[j+3]*r,pos[j+4]*r-87*f*f,pos[j+5]*r)
 ends.geometry.attributes.position.copyAt(j/6,v,j/3+1)
 }
 ends.geometry.attributes.position.needsUpdate=true;ends.material.opacity=.84*smooth(1.58-f)*smooth(f*5.8)
 v.needsUpdate=true;obj.material.opacity=smooth(1.58-f);flash.material.opacity=clamp(1-1.6*f)*.97
 }
 })
 return {win,sleighState}
}

function mountWinterVillage(a,win){
 const {T,texture,face,halo,place,tick}=a
 let seed=24
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

 function layer(name,z,w,h,base,paint){
  const m=texture(w,h,c=>{
   c.translate(w/2,h+base);c.scale(1,-1)
   paint(c)
  },false)
  m.transparent=false;m.alphaTest=.45
  const plane=face(win,m,0,base+h/2,z,w,h)
  plane.name=name
 }
 layer('Moon',-3490,380,380,2100,(c)=>{
  const wash=c.createLinearGradient(-80,2400,80,2160)
  wash.addColorStop(0,'#fffde2');wash.addColorStop(1,'#f0d4af')
  disk(c,0,2290,141,wash)
  for(let j=0;j<45;j++){
   const u=random()*tau,r=110*Math.sqrt(random())
   disk(c,Math.sin(u)*r,2290+Math.cos(u)*r,3+random()*21,'#cca78c19')
  }
 })
 win.getObjectByName('Moon').position.set(-1080,2490,-3490)
 halo(win,-1080,2490,-3500,1660,0xffdfab,.72)

 win.remove(...a.oldBanks)
 delete a.oldBanks
 // Shared vertex colours soften snow while preserving hard architectural edges.
 const linear=Array.from({length:256},(_,i)=>new T.Color(i/255,0,0).convertSRGBToLinear().r)
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
 for(const [vertices,indices] of villageGeometry.chunks){
  const data=new DataView(asBytes(vertices).buffer),n=data.byteLength/9
  const positions=new Float32Array(n*3),colors=new Float32Array(n*3)
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
   positions[3*i+j]=data.getInt16(i*9+2*j,true)
   colors[3*i+j]=linear[data.getUint8(i*9+6+j)]
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(new T.BufferAttribute(new Uint16Array(asBytes(indices).buffer),1))
  geo.setAttribute('position',new T.BufferAttribute(positions,3))
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  place(win,new T.Mesh(geo,material)).name='Winter valley'
 }
 const lamps=villageGeometry.lights.map(([x,y,z,r])=>halo(win,x,y,z+4,r,0xff9c38,.5))
 const plume=texture(64,64,c=>glow(c,32,32,32,'#cbe4ff'),false).map
 const smoke=villageGeometry.chimneys.filter(([x])=>Math.abs(x)<920).map(([x,y,z],i)=>{
  const mist=new T.SpriteMaterial({map:plume,transparent:true,depthWrite:false})
  return {x,y,z,mist,puff:place(win,new T.Sprite(mist)),phase:i*.39}
 })
 tick.push(t=>{
  lamps.forEach((s,i)=>s.material.opacity=.52+.16*Math.sin(t*1.9+i*7)+.07*Math.cos(t*4+i))
  for(const {x,y,z,mist,puff,phase} of smoke){
   const age=(t*.29+phase)%1
   puff.position.set(x+55*age+10*Math.sin(phase+age*6),y+128*age,z+6)
   puff.scale.setScalar(41+103*age);mist.opacity=.35*Math.sin(PI*age)
  }
 })
}

