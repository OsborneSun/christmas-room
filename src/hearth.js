
// One playhead per click. Reuse a batch only after its last particle has faded.
// The prop keeps its own phase so repeated taps sustain the motion without snapping.
function burstTrack(a,id,life,make,paint){
 const active=[],pool=[]
 let first=0,last=-100,serial=0
 a.onMotion(id,t=>{
  if(t-last>=life)first=t
  last=t
  active.push({at:t,items:pool.pop()||make(),angle:serial++*2.39996})
 })
 const state={phase:0,pulse:0,energy:0}
 return t=>{
  state.phase=t-first;state.pulse=state.energy=0
  for(let i=active.length-1;i>=0;i--){
   const {at,items,angle}=active[i],d=t-at
   if(d>=life){
    for(const item of items)item.visible=false
    pool.push(items);active.splice(i,1);continue
   }
   const pulse=smooth(d/.13)*(1-smooth((d-.16)/.83))
   const energy=smooth(d/.22)*(1-smooth((d-life*.4)/(life*.6)))
   state.pulse+=(1-state.pulse)*pulse
   state.energy+=(1-state.energy)*energy
   paint(items,d,angle)
  }
  return state
 }
}

function buildHearth(a){
 const {T,S,V,rgb,place,group,mesh,mat,basic,cube,cyl,ball,ring,flat,face,faced,tube,texture,surface,gold,red,pine,cream,black,navy,ao,shade,label,halo,light,bow,rnd,bind,touches,elapsed,tick,edits,wood,walnut,dark,grain}=a
 const mantle=group(S,624,0,-320);mantle.name='mantle'
 let stone=surface(798,840,(c,w,h)=>{
 c.fillStyle='#271c17';c.fillRect(0,0,w,h)
 for(let j=0;j<13;j++)for(let i=-1;i<6;i++){c.fillStyle=['#613227','#71412d','#834831','#643223','#77412d'][~~(rnd()*5)]
 let x=i*133+66*(j%2),y=j*65;c.fillRect(x+2,y,129,61);c.fillStyle='#ffb6784a';c.fillRect(x+2,y+2,129,4);c.fillRect(x+3,y+6,3,55)}
 grain(c,w,h,88000)
 const soot=c.createRadialGradient(w*.5,h*.58,31,w*.5,h*.58,w*.59)
 soot.addColorStop(0,'#0e050008');soot.addColorStop(.74,'#1508032b');soot.addColorStop(1,'#070404b8')
 c.fillStyle=soot;c.fillRect(0,0,w,h)
 })
 stone.bumpMap=stone.map;stone.bumpScale=7.6;stone.specular.setHex(0x030201)
 a.stone=stone
 const archMat=0x9a5330
 let fire=bind(group(mantle,0,0,0),'fire','上下拖动调节炉火',[0,447,5])
 cube(fire,stone,0,494,-207,967,862,56)
 const granite=mat(0x62422b)
 granite.specular.setHex(0x38281b);granite.shininess=25
 granite.userData.finish='FLOOR'
 cube(fire,granite,0,119,45,1180,137,876)
 cube(mantle,wood,0,1181,-19,1608,566,595)
 for(let d of [-1,1]){
 cube(mantle,stone,478*d,521,-34,51,831,588)
 cube(mantle,archMat,653*d,656,-22,338,1270,621)
 for(let j=-3;j<=3;j++)cyl(mantle,wood,643*d+j*40,682,272,22,1089)
 for(let [y,w,h] of [[85,371,157],[195,351,94],[1214,336,61],[1253,371,44]])cube(mantle,wood,649*d,y,-12,w,h,656)
 cube(mantle,gold,479*d,553,316,12,833,22)
 cube(mantle,dark,546*d,140,270,22,297,25)
 ball(mantle,gold,546*d,309,270,26)
 }
 for(let [y,m,w,h,d] of [[976,wood,958,89,59],[1015,gold,1663,17,26],[1062,walnut,1648,41,42],[1424,walnut,1749,118,703],[1496,wood,1842,74,801],[1540,gold,1821,10,789]])cube(mantle,m,0,y,d>200?-29:284,w,h,d)
 // Logs rest against the grate with an ash crust and tiny glowing cracks.
 const bark=charcoal(a)
 const logs=[
 [-74,209,-115,525,.11,.17],[49,211,-18,571,-.1,-.24],[3,219,100,619,.05,.09],
 [-121,248,187,431,.13,-.26],[124,254,172,376,-.18,.29],
 [-58,283,68,398,.1,.49],[28,300,215,471,.115,-.12]]
 for(let [x,y,z,length,roll,yaw] of logs){
 const log=cyl(fire,bark,x,y,z,49,length)
 log.rotation.set(0,yaw,PI/2+roll,'YXZ')
 }
 for(let x=-366;x<=366;x+=122)cyl(fire,0x241d1b,x,255,298,10,181).rotation.x=-.32
 cube(fire,0x251b16,0,257,296,788,15,26)
 const fireLight=light(mantle,0,447,554,0xffb05e,2.0,1680)
 const inner=light(mantle,0,399,-36,0xffad63,3.0,866)
 const glow=halo(fire,0,451,265,882,0xff9439,.41)
 const ash=shade(0,137,996,538,189,fire);ash.renderOrder=-4
 let coals=basic(0xffb54d),cinders=[]
 for(let i=0;i<54;i++){
 let x=rnd()*606-303,y=191+rnd()*40,z=149+rnd()*105,r=1.55+rnd()*6.8
 const ember=ball(fire,coals,x,189+(y-191)*.44,z,r,r*.46,r*.78)
 ember.rotation.y=i*7.42
 cinders.push(ember)
 }
 // Keep later scenery on the same deterministic seed as the original scene.
 for(let i=0;i<42;i++)rnd()
 const flame=buildFlame(a,fire),beams=[],spark=basic(0xffcc78)
 for(let i=0;i<31;i++){
 let x=rnd()*446-223,z=rnd()*133+4,r=1+rnd()*3
 beams.push({b:ball(fire,spark,x,280,z,r),x,r})
 }
 fire.userData.dynamic=true
 tick.push(t=>{
 let q=C.fire/100,f=.99+.055*Math.sin(5.83*t+.33*Math.cos(9*t))+.047*Math.cos(11.8*t)+.018*Math.sin(t*18)
 flame(t,q);a.heat=q*f
 inner.intensity=3.9*q*f;inner.position.x=42*Math.sin(t*3.4)+14*Math.sin(t*8.1)
 inner.position.y=295+q*(208+26*Math.sin(t*5.83))
 fireLight.intensity=2.38*q*f;glow.material.opacity=.5*q*f
 glow.position.y=324+172*q;glow.scale.setScalar(580+533*q)
 bark.emissiveIntensity=1.68*q*f
 coals.color.copy(rgb(0xff8e2f)).multiplyScalar(.79*q*f)
 cinders.forEach((b,i)=>{b.visible=q>0;b.scale.y=(2.1+1.64*Math.sin(i*i+2.5*t))*q+1.1})
 beams.forEach(({b,x,r},i)=>{
 let d=(i*.723+t*(.44+.026*(i%9)))%1
 b.visible=q>.05&&d<.64&&Math.sin(i*17+Math.floor(i*.723+t*(.44+.026*(i%9)))*7.2)>.16
 if(!b.visible)return
 b.position.y=312+d*(317+537*q)
 b.position.x=x*(1-d*.28)+31*Math.sin(t*4+i+d*8)+d*43*Math.sin(11*i-t)
 let s=r*Math.sin(d*4.9)*Math.sqrt(q)*.9
 b.scale.set(s,s*(1.28+.68*d),s)
 })
 })
 // Carved mantle clock, candles and the miniature snow globe.
 let clock=group(mantle,332,1690,-43);clock.name="clock"
 faced(clock,walnut,0,0,0,143,137);faced(clock,gold,0,0,70,132,12);faced(clock,cream,0,0,80,120,10)
 for(let i=0;i<12;i++){let a=i*PI/6;cube(clock,black,Math.sin(a)*99,Math.cos(a)*99,89,6,21,5).rotation.z=-a}
 const hour=cube(clock,black,0,27,93,10,72,4)
 const minute=cube(clock,black,0,39,98,7,98,4)
 hour.name='hourHand';minute.name='minuteHand'
 hour.userData.animated=minute.userData.animated=true
 ball(clock,gold,0,0,105,10)
 // Reuse the imported hand mesh after Blender's indexed hierarchy is bound.
 let second
 function addSecondHand(){
 second=minute.clone();second.name='secondHand';second.material=mat(0xbf1c21)
 second.scale.set(4.4,119,2);second.position.z=102
 clock.add(second)
 }
 function pointHand(hand,turns,radius){
 const angle=turns*tau
 hand.rotation.z=-angle
 hand.position.x=Math.sin(angle)*radius;hand.position.y=Math.cos(angle)*radius
 }
 function setTime(now){
 const seconds=now.getSeconds(),minutes=now.getMinutes()+seconds/60
 pointHand(hour,(now.getHours()%12+minutes/60)/12,27)
 pointHand(minute,minutes/60,39)
 if(second)pointHand(second,seconds/60,35.5)
 }
 setTime(new Date())
 cube(clock,dark,0,-132,0,345,39,201)
 for(let d of [-1,1]){
 let cd=group(mantle,d*715,1540,34)
 for(let [y,r,h,m] of [[16,68,22,gold],[81,19,138,gold],[154,47,32,gold],[296,23,260,cream]])cyl(cd,m,0,y,0,r,h)
 const wick=ball(cd,basic(0xffefaf),0,452,0,12,34,12)
 let h=halo(cd,0,451,27,679,0xffd371,.86)
 const flameLight=light(cd,0,452,85,0xffcf7b,1.46,985)
 tick.push(t=>{const k=.97+.053*Math.cos(7*t+d)+.036*Math.sin(13*t+d)
 wick.rotation.z=.12*Math.sin(t*4+d)+.06*Math.cos(t*11+d);wick.scale.y=34*k
 h.material.opacity=.86*k;flameLight.intensity=1.46*k})
 }
 snowGlobe(a,mantle)
 function garland(p,coords,count,s){
 let branch=new T.CatmullRomCurve3(coords.map(v=>V(...v)))
 mesh(p,new T.TubeGeometry(branch,64,23*s,7),0x153219)
 for(let i=0;i<count;i++){
 let v=branch.getPointAt(i/(count-1)),ax=rnd()*tau
 let l=ball(p,[0x163822,0x214821,0x28532a,0x112c1c][i%4],v.x+Math.sin(ax)*44*s,v.y+Math.cos(ax)*43*s,v.z+rnd()*35*s,15*s,65*s,17*s)
 l.rotation.z=1.6+Math.sin(i*.8)*1.1
 if(i%8===0)for(let k=0;k<3;k++)ball(p,red,v.x+Math.cos(k*2)*17*s,v.y+Math.sin(k*2)*16*s,v.z+56*s,15*s)
 }
 }
 a.garland=garland
 garland(mantle,Array.from({length:21},(_,i)=>[-887+88*i,1517-84*Math.abs(Math.sin(i*PI/5)),382]),189,1)
 for(let i=0;i<4;i++){
 let x=i*406-616,p=bind(group(mantle,x,1442,401),'sock-'+i,'拉一拉第 '+(i+1)+' 只圣诞袜',[0,-201,10])
 let col=i%2?0x8c1020:0xae1223
 let path=new T.CatmullRomCurve3([[0,0,0],[0,-118,0],[-16,-250,0],[13,-292,0],[91,-327,0]].map(v=>V(...v)))
 mesh(p,new T.TubeGeometry(path,22,72,21),col);ball(p,col,93,-327,0,72,72,72)
 cyl(p,cream,0,-36,0,94,88,93)
 for(let y of [-83,-106])cyl(p,gold,0,y,0,74,8)
 let ribbon=group(mantle,x,1448,508);ribbon.userData.dynamic=true
 let pieces=[]
 for(let j=0;j<20;j++)pieces.push(mesh(ribbon,new T.TubeGeometry(new T.CatmullRomCurve3([V(-10,-28,4),V(-14,-8,0),V(10,8,2),V(4,29,-8)]),8,4.8,4),[gold,red,cream,0x46a475][j%4]))
 for(const m of pieces)m.visible=false
 let unused=true
 const bursts=burstTrack(a,'sock-'+i,2.05,()=>{
  if(unused){unused=false;return pieces}
  return pieces.map(m=>place(ribbon,m.clone()))
 },(items,d,angle)=>items.forEach((m,j)=>{
  m.visible=true
  m.position.set(Math.cos(j*4.15+angle)*d*330,(650+21*j+62*Math.sin(angle+j))*d-605*d*d,d*(74+j*17))
  m.rotation.set(j+3*d,d*5+j*2,d*7+j*3+angle);m.scale.setScalar(clamp(2.05-d))
 }))
 tick.push(t=>{
  const {phase,energy}=bursts(t)
  p.rotation.z=(i===2?.13:-.125)+Math.sin(11*phase)*.28*energy
 })
 }
 for(let j of [-1,1]){
 let c=bind(group(mantle,j*796,162,425),'cane','摇一摇薄荷拐杖糖',[0,361,0]);c.rotation.y=j<0?PI:0
 let path=new T.CatmullRomCurve3([[0,0,0],[0,205,0],[0,438,0],[33,512,0],[105,524,0],[156,481,0],[157,439,0]].map(v=>V(...v)))
 let m=surface(128,512,(c,w,h)=>{c.fillStyle='#fff8cb';c.fillRect(0,0,w,h);for(let i=-1;i<15;i++){c.fillStyle='#b01717';c.beginPath();c.moveTo(0,i*40);c.lineTo(128,i*40-40);c.lineTo(128,i*40-22);c.lineTo(0,i*40+18);c.fill()}})
 mesh(c,new T.TubeGeometry(path,68,26,14),m);bow(c,0,240,33*j,1.5)
 tick.push(t=>{let d=elapsed('cane',t);c.rotation.z=Math.sin(d*12)*.2*clamp(1-d/1.5)})
 }
 return {setTime,addSecondHand}
}


// Rock about the base, with independent trails of stars and ice crystals.
function snowGlobe(a,mantle){
 const {T,group,bind,place,mat,basic,ball,cyl,ring,halo,texture,wood,pine,cream,gold,rnd,elapsed,tick}=a
 const globe=bind(group(mantle,-397,1614,48),'globe','点亮水晶球，让雪花飘起来',[0,86,0])
 cyl(globe,wood,0,-33,0,105,72,124);ring(globe,gold,0,108,7)
 const glass=new T.MeshPhongMaterial({transparent:true,color:0xb4dfee,opacity:.22,depthWrite:false,shininess:48,emissive:0x77c2fe,emissiveIntensity:0})
 ball(globe,glass,0,79,0,124)
 const fir=cyl(globe,pine,0,62,0,2,129,52);ball(globe,cream,0,5,0,90,21,88)
 fir.material=mat(pine).clone()
 fir.material.emissive.setHex(0x458d6b)
 fir.material.emissiveIntensity=0
 const snow=basic(0xfff7e6),flakes=[]
 for(let i=0;i<42;i++){
 const phase=rnd()*tau,h=26+rnd()*116,r=.54+.42*rnd()
 const dot=ball(globe,snow,0,h,0,3.2+i%4*.58)
 dot.userData.animated=true
 flakes.push({dot,phase,h,r})
 }
 const shine=halo(globe,0,86,132,498,0xffd57f,0)
 shine.renderOrder=3
 // Reusable glass highlights and snow crystals. The halo stays behind the sparkles.
 const glint=texture(64,64,c=>{
 glow(c,32,32,31,'#ffbc56',.76);flare(c,32,32,31)
 disk(c,32,32,5,'#fff')
 },false).map
 const crystal=texture(64,64,c=>{
 c.translate(32,32);c.lineWidth=4;c.strokeStyle='#edfbff';c.lineCap='round'
 for(let i=0;i<6;i++){
 c.beginPath();c.moveTo(0,0);c.lineTo(0,-29)
 c.moveTo(-7,-21);c.lineTo(0,-14);c.lineTo(7,-21);c.stroke()
 c.rotate(PI/3)
 }
 },false).map
 const makeSparks=()=>Array.from({length:16},(_,i)=>{
 const star=i%2===0
 const m=new T.SpriteMaterial({map:star?glint:crystal,transparent:true,depthWrite:false,blending:star?T.AdditiveBlending:T.NormalBlending})
 const s=place(globe,new T.Sprite(m));s.renderOrder=4;s.visible=false
 return s
 })
 const bursts=burstTrack(a,'globe',4.2,makeSparks,(items,d,angle)=>{
 items.forEach((s,i)=>{
 const star=i%2===0
 const age=(d-(star?.04:.32)-i*.073)/(star?1.12:2.32)
 s.visible=age>0&&age<1
 if(!s.visible)return
 const a=i*2.39996+angle,burst=1-(1-age)**3
 const x=Math.sin(a)*(star?146:197)*burst+Math.sin(age*6+i)*18
 const y=89+(star?Math.cos(a)*146*burst:burst*(115+80*Math.cos(a))-age*age*228)
 s.position.set(x,y,144+Math.sin(a)*18)
 const flash=star?Math.sin(PI*age)**2:smooth(age/.22)*(1-smooth((age-.55)/.45))
 s.material.opacity=flash
 s.material.rotation=star?.32*Math.sin(a+d*2):a+age*1.58
 s.scale.setScalar((star?115:64)*(.55+.45*flash))
 })
 })
 let resting=false
 tick.push(t=>{
 const {phase:d,pulse:surge,energy:soft}=bursts(t)
 if(resting&&!soft&&!surge)return
 resting=!soft&&!surge
 const rock=.103*Math.sin(d*8.2)*(.7*soft+.3*surge)
 globe.rotation.z=rock
 globe.position.x=-397-69*Math.sin(rock)
 globe.position.y=1614+115*Math.abs(Math.sin(rock))-69*(1-Math.cos(rock))
 shine.material.opacity=.50*surge+.23*soft
 shine.visible=!resting
 glass.emissiveIntensity=.81*surge+.44*soft
 fir.material.emissiveIntensity=.62*soft
 for(let i=0;i<flakes.length;i++){
 const {dot,phase,h,r}=flakes[i]
 const u=d/(2.8+(i%8)*.16)
 const lift=soft*(.72-.28*Math.cos(u*tau))
 const y=h+lift*(138+28*Math.cos(phase)-h)+soft*Math.sin(u*tau)*(10+9*Math.cos(phase*3))
 // Cross-section of the sphere at this height keeps every flake behind the glass.
 const radius=Math.sqrt(Math.max(0,115*115-(y-79)**2))*r
 const angle=phase+soft*(2.5*Math.sin(u*tau+phase)+1.7*Math.sin(u*PI))
 dot.position.set(Math.sin(angle)*radius,y,Math.cos(angle)*radius)
 dot.scale.setScalar(3.2+i%4*.58+soft*(1.9+1.23*Math.sin(phase+d*6)))
 }
 })
}

