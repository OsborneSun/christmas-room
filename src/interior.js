
function buildInterior(a){
 const {T,S,V,rgb,place,group,mesh,mat,basic,cube,cyl,ball,ring,flat,face,faced,tube,texture,surface,gold,red,pine,cream,black,navy,ao,shade,label,halo,light,bow,rnd,bind,touches,elapsed,tick,edits}=a
 const grain=(c,w,h,steps=9000)=>{
 for(let i=0;i<steps;i++){c.fillStyle=rnd()<.5?'#fff5d20e':'#00000025';c.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}
 }
 function walnut(color,planks=false){
 let m=surface(768,512,(c,w,h)=>{
 c.fillStyle=color;c.fillRect(0,0,w,h)
 for(let j=0;j<1650;j++){
 c.beginPath();let x=rnd()*w,y=rnd()*h,s=rnd()*11,d=rnd()*330
 c.moveTo(x,y);c.bezierCurveTo(x+d*.55,y-s,x+d*.64,y+s,x+d,y);c.strokeStyle=rnd()<.6?'#1a020127':'#ffaf5720';c.lineWidth=.3+rnd()*1.7;c.stroke()
 }
 if(planks)for(let i=0;i<8;i++){
 let x=rnd()*w,y=i*64
 c.fillStyle='#130501';c.fillRect(0,y,w,2.5);c.fillRect(x,y,2,64)
 c.fillStyle='#ef995940';c.fillRect(0,y+2,w,1);c.fillRect(x+2,y,1,64)
 }
 grain(c,w,h)
 });m.shininess=42;m.specular.setHex(0x150f09);return m
 }
 const walnutMat=walnut('#592b19'),dark=walnut('#361910'),wood=walnut('#904724'),floor=walnut('#72331c',true)
 Object.assign(a,{walnut:walnutMat,dark,wood,grain})
 floor.map.repeat.set(3,3);flat(S,floor,0,0,2180,6500,5900)
 const wallpaper=surface(512,512,(c,w,h)=>{
 c.fillStyle='#d7d0b8';c.fillRect(0,0,w,h)
 for(let i=0;i<32;i++){c.fillStyle='#fff8d817';c.fillRect(i*16,0,6,512)}
 for(let j=0;j<8;j++)for(let k=0;k<8;k++){let x=k*64+32*(j%2),y=j*64;c.fillStyle='#643d181a';for(let i=0;i<4;i++){c.beginPath();c.ellipse(x+Math.cos(i*PI/2)*6,y+Math.sin(i*PI/2)*6,3,9,i*PI/2,0,tau);c.fill()}}
 grain(c,w,h,43000)
 })
 wallpaper.map.repeat.set(3,3)
 edits.push(()=>wallpaper.color.copy(rgb(({green:0x354d2b,clay:0xb36555,oat:0xd8bb85})[C.wall])))
 const brass=0x9c6829,base=0x391707
 // Three wall returns and real window opening.
 cube(S,wallpaper,-850,1790,-709,4760,3580,110)
 cube(S,wallpaper,3050,1790,-709,490,3580,110)
 cube(S,wallpaper,2168,3135,-710,1290,890,110)
 cube(S,wallpaper,2168,380,-710,1290,760,110)
 cube(S,dark,0,3390,1770,6720,120,5950)
 for(let i=-1;i<=1;i++){
 let r=group(S,i*3170,0,i?2290:-650);r.rotation.y=-i*PI/2
 if(i)cube(r,wallpaper,0,1720,-54,6100,3540,110)
 let span=i?6020:6390
 cube(r,walnutMat,0,319,0,span,640,34)
 for(let [y,h,d,m] of [[42,84,79,dark],[106,22,57,wood],[610,55,58,dark],[649,27,92,walnutMat],[665,6,94,brass],[3199,50,55,dark],[3247,40,99,wood],[3304,90,190,dark],[3272,7,152,brass]])cube(r,m,0,y,10,span,h,d)
 for(let n=-6;n<=6;n++){
 let x=n*492
 for(let j of [-1,1]){cube(r,dark,x+j*216,352,22,23,418,21);cube(r,wood,x,352+j*206,21,442,20,20)}
 }
 if(i){for(let j=-3;j<=3;j++)for(let q of [-1,1]){cube(r,brass,j*976+q*440,1930,10,6,2280,5);cube(r,brass,j*976,1930+q*1140,10,880,6,5)}}
 }
 for(let [x,w] of [[-2390,1340],[-890,1450],[672,1530],[2960,220]])for(let j of [-1,1]){
 cube(S,0x24311a,x+j*w*.5,1930,-633,18,2340,20);cube(S,brass,x+j*(w*.5-19),1930,-621,5,2307,4)
 cube(S,brass,x,1930+j*1154,-621,w-33,6,5)
 }
 const rug=surface(1536,1024,(c,w,h)=>{
 c.fillStyle='#701e19';c.fillRect(0,0,w,h)
 for(let i=0;i<9;i++){let u=[8,14,27,40,49,102,117,128,138][i];c.strokeStyle=['#34110a','#c49750','#2a332a','#d89f68'][i%4];c.lineWidth=[10,4,16,5,4,8,14,4,3][i];c.strokeRect(u,u,w-u*2,h-u*2)}
 function rosette(x,y,r){
 c.save();c.translate(x,y);c.fillStyle='#c58352'
 for(let i=0;i<8;i++){c.rotate(PI/4);c.beginPath();c.ellipse(0,r*.56,r*.16,r*.32,0,0,tau);c.fill();c.fillRect(0,r,r*.17,r*.15)}
 disk(c,0,0,r*.33,'#1b3029');disk(c,0,0,r*.17,'#f6bb7a');c.restore()
 }
 for(let j=0;j<10;j++)for(let i=0;i<17;i++){let x=184+i*72+(j%2)*36,y=178+j*74;rosette(x,y,(i+j)%2?21:31)}
 for(let i=70;i<w-65;i+=53){rosette(i,73,19);rosette(i,h-73,19)}
 for(let i=130;i<h-130;i+=52){rosette(73,i,18);rosette(w-73,i,18)}
 grain(c,w,h,196000)
 })
 flat(S,rug,-230,4,1790,4960,2160)
 // Solid book spines and inset shelves.
 const shelf=group(S,-2470,0,-20);shelf.name='bookshelf';shelf.rotation.y=.48
 const books=[0x561d18,0x915026,0x623129,0x22382c,0x502020,0x976043,0x422531,0x282736]
 cube(shelf,dark,0,1440,-176,1220,2880,65)
 for(let x of [-584,0,584])cube(shelf,walnutMat,x,1430,0,64,2850,435)
 for(let i=0;i<7;i++){
 let y=i*379+135
 cube(shelf,walnutMat,0,y,0,1220,45,435);cube(shelf,brass,0,y+12,222,1210,7,9)
 for(let side of [-1,1]){
 let x=side*292-246
 while(x<side*292+204){
 let w=29+rnd()*43,h=210+rnd()*128,z=152-rnd()*53
 cube(shelf,books[Math.floor(rnd()*8)],x+w/2,y+23+h/2,z-90,w-3,h,177)
 for(let off of [30,h-31,h-45])cube(shelf,brass,x+w/2,y+23+off,z,w-8,5,3)
 if(rnd()<.5)cube(shelf,0xe0ab68,x+w/2,y+h*.62,z,w*.6,45,3)
 x+=w
 }
 }
 }
 for(let [y,w,h] of [[2805,1230,130],[2865,1300,48],[2910,1370,36],[93,1270,118]])cube(shelf,dark,0,y,0,w,h,497)
 // Reading lamp: fluted open shade and a brass stem.
 const lamp=bind(group(S,-2525,0,720),'lamp','落地灯',[0,1300,0])
 cyl(lamp,gold,0,52,0,154,81,183);cyl(lamp,gold,0,715,0,18,1392)
 ball(lamp,gold,0,1368,0,59,91,59)
 let pleats=new T.CylinderGeometry(135,258,321,100,1,true)
 let pts=pleats.attributes.position
 for(let i=0;i<pts.count;i++)if((i%101)%2){pts.setX(i,pts.getX(i)*1.1);pts.setZ(i,pts.getZ(i)*1.1)}
 pleats.computeVertexNormals()
 let shadeMat=new T.MeshPhongMaterial({color:rgb(0xf9be63),emissive:rgb(0xd28837),side:T.DoubleSide})
 mesh(lamp,pleats,shadeMat,0,1310,0);ring(lamp,brass,1148,272,8);ring(lamp,brass,1470,141,8)
 const glowLamp=halo(lamp,0,1270,172,914,0xffbf6b,.28),readingLight=light(lamp,38,1088,0,0xffb354,2.5,1920)
 let lit=1
 tick.push((t,dt)=>{lit=lerp(lit,game.reading?1:0,clamp(dt*8));glowLamp.material.opacity=.35*lit;readingLight.intensity=2.5*lit;shadeMat.emissiveIntensity=lit;shadeMat.color.copy(rgb(0xf9be63)).multiplyScalar(.24+.76*lit)})
 const chair=group(S,-1880,0,902);chair.rotation.y=.56
 const tartan=surface(256,256,(c,w,h)=>{c.fillStyle='#7b1613';c.fillRect(0,0,w,h);for(let i=0;i<2;i++){for(let j=0;j<4;j++){c.fillStyle='#0a221ecd';c.fillRect(j*66+5,0,23,h);c.fillStyle='#fcda906e';c.fillRect(j*66+13,0,3,h)}c.translate(256,0);c.rotate(PI/2)}})
 for(let s of [-1,1])for(let z of [-1,1])cyl(chair,dark,s*236,162,z*201,32,319,21)
 cube(chair,tartan,0,310,0,640,138,565);cube(chair,tartan,0,611,-241,640,668,142).rotation.x=-.13
 for(let j of [-1,1]){cube(chair,walnutMat,j*305,458,0,105,229,529);ball(chair,tartan,j*308,571,0,76,61,301)}
 const snow=bind(group(chair,0,387,0),'snow','碰一碰小雪人',[0,265,0])
 ball(snow,cream,0,142,0,175,159,151);cyl(snow,red,0,271,0,127,51)
 const head=group(snow,0,256,0);ball(head,cream,0,122,0,130,123,119)
 for(let j of [-1,1])ball(head,black,j*48,127,108,12)
 cyl(head,0xef5c13,0,104,151,2,92,21).rotation.x=PI/2
 for(let i=-2;i<3;i++)ball(head,black,i*15,65+3*i*i,105,5)
 for(let y of [108,177,224])ball(snow,black,0,y,150-(y-140)**2*.003,11)
 cyl(head,black,0,220,0,158,17);cyl(head,pine,0,284,0,98,129);cyl(head,red,0,248,0,101,31)
 tick.push(t=>{let d=elapsed('snow',t);head.rotation.z=.18+Math.sin(d*8)*.35*clamp(1-d/2)})
 function teddy(x,z,r,lion=false){
 const id=lion?'lion':'teddy'
 const p=bind(group(S,x,5,z),id,lion?'轻拍树前的小熊':'轻拍右边的小熊',[0,656,154])
 p.scale.setScalar(r);p.rotation.y=lion?.12:-.51
 const f=lion?0xd59345:0xb66931
 const contact=shade(x,z,779*r,506*r)
 // Compress at the feet, spring up, then absorb the landing with a smaller hop.
 const arc=u=>4*clamp(u)*(1-clamp(u))
 let resting=true
 tick.push(t=>{
 const d=elapsed(id,t)
 if(d>=.84&&resting)return
 resting=d>=.84
 const lift=arc((d-.12)/.36)+.24*arc((d-.56)/.19)
 const squash=.085*arc(d/.12)+.048*arc((d-.48)/.08)+.017*arc((d-.75)/.09)
 const stretch=1-squash+.034*lift,w=r/Math.sqrt(stretch)
 p.position.y=5+lift*r*76
 p.scale.set(w,r*stretch,w)
 p.rotation.z=lift ? (lion?1:-1)*.048*lift : 0
 contact.scale.setScalar(1-.13*lift)
 })
 ball(p,f,0,284,0,215,272,201);ball(p,0xf2ba78,0,291,141,147,159,79)
 if(lion)for(let j=0;j<16;j++)ball(p,0x7e3818,194*Math.cos(j*PI/8),658+195*Math.sin(j*PI/8),-27,85,89,112)
 ball(p,f,0,671,0,242,217,194)
 for(let j of [-1,1]){
 ball(p,f,178*j,803,-28,102,108,69);ball(p,0x7f411e,178*j,810,18,67,72,35)
 ball(p,f,j*215,336,44,92,198,99).rotation.z=j*.38
 ball(p,f,j*148,118,158,133,115,177);ball(p,0xeba763,j*148,128,289,87,88,46)
 ball(p,black,j*87,699,180,18,20,15);ball(p,cream,j*87-5,705,193,5)
 }
 ball(p,0xf1b778,0,619,167,109,77,66);ball(p,black,0,652,225,42,29,21)
 tube(p,0x3c1108,[[-42,605,228],[0,589,232],[42,605,228]],4)
 bow(p,0,487,153,2.1)
 }
 teddy(2250,911,.85);teddy(-447,1653,.54,true)
 // The tabletop origin and all of its children remain fixed throughout the shot.
 let furniture=bind(group(S,1445,0,1330),'table','走近壁炉旁的小桌',[0,453,220])
 furniture.rotation.y=.427
 let desk=group(furniture,0,480,-116);desk.scale.setScalar(.612);desk.name='Tabletop'
 const runner=surface(512,256,(c,w,h)=>{c.fillStyle='#a57e50';c.fillRect(0,0,w,h);for(let n of [6,17,23,233,239,250]){c.fillStyle='#6e180c';c.fillRect(0,n,w,n%2?4:2)}grain(c,w,h,11800)})
 cube(furniture,walnutMat,0,453,0,1110,46,626).castShadow=true
 cube(furniture,brass,0,432,0,1104,6,622)
 cube(furniture,dark,0,391,0,1030,77,534)
 cube(furniture,runner,0,477,0,1111,4,374)
 for(let j of [-1,1]){faced(furniture,gold,j*230,395,278,14,28);cube(furniture,wood,j*239,395,265,462,59,11)}
 for(let x of [-460,460])for(let z of [-220,220]){
 for(let [y,r,h,b] of [[56,29,111,22],[182,52,196,29],[320,38,106,38]])cyl(furniture,dark,x,y,z,r,h,b)
 for(let y of [111,263,295])ball(furniture,walnutMat,x,y,z,51,29,51)
 }
 cube(furniture,dark,0,91,0,997,29,511);shade(1440,1390,1620,1220)
 light(furniture,-485,1106,390,0xffdfb4,.52,1550)
 Object.assign(a,{floor,rug,runner,wallpaper,tartan,shadeMat})
 return {desk}
}

