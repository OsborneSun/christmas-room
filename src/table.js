// Dimensions here are local to the table. Parent furniture supplies the world transform.
function buildToys(api,S){
 const {T,place,group,mesh,cube,cyl,ball,ring,flat,texture,gold,red,pine,cream,black,navy,ao,label,bind,world}=api
 const shadow=(x,z,w,h)=>flat(S,ao,x,0,z,w,h)
 // 旋转木马
 let carousel=group(S,-511,0,119),spin=group(carousel),horses=[],bulb=new T.MeshPhongMaterial({color:0xffda85,emissive:0xffb045,emissiveIntensity:.2})
 spin.name='roundabout'
 shadow(-497,126,523,472)
 for(let [y,r,h,c] of [[12,154,23,0x491616],[26,160,7,gold],[42,149,29,pine],[59,153,7,gold],[65,147,7,red],[70,141,6,0x482220],[77,134,8,0x126056],[196,26,239,gold],[193,21,222,red]])cyl(carousel,c,0,y,0,r,h)
 for(let i=0;i<24;i++){
 let a=i*tau/24;ball(carousel,gold,Math.sin(a)*151,42,Math.cos(a)*151,4.7)
 let tile=mesh(spin,new T.CylinderGeometry(20,181,104,5,1,true,a,tau/24+.002),i%2?cream:0x193452,0,362,0)
 let pole=group(spin);pole.rotation.y=a
 ball(pole,i%2?red:pine,0,291,161,23,22,15)
 ball(pole,bulb,0,290,177,6)
 let rod=cyl(pole,gold,0,364,102,2.3,191);rod.rotation.x=-1
 }
 cyl(spin,navy,0,297,0,176,32);ring(spin,gold,311,180,5);ring(spin,gold,277,164,4)
 cyl(spin,gold,0,418,0,20,19,27);ball(spin,red,0,436,0,16);cyl(spin,gold,0,456,0,2,29,10)
 for(let i=0;i<7;i++){
 let arm=group(spin);arm.rotation.y=tau*i/7
 cyl(arm,gold,0,180,112,3,205)
 let h=group(arm,0,173,112);horses.push(h);h.name="pony-"+i
 let ivory=i%2?0xf9ddad:0xfff9de
 ball(h,ivory,0,0,0,42,19,14);ball(h,ivory,29,16,0,12,29,11).rotation.z=-.44
 ball(h,ivory,42,37,0,20,10,10).rotation.z=-.42;ball(h,red,-4,13,0,21,10,16)
 ball(h,gold,-39,-6,0,9,26,9).rotation.z=-.65;ball(h,gold,24,20,0,6,22,9).rotation.z=-.49
 for(let s of [-1,1]){ball(h,black,45,40,8*s,2.6);cyl(h,ivory,33,49,6*s,1,17,4);for(let j of [-1,1]){
 let leg=group(h,j*23,-7,s*8);leg.rotation.z=j*.4+.28*s;cyl(leg,ivory,0,-14,0,6,36,3);ball(leg,gold,2,-32,0,6,5,4)
 }}
 }
 const storybook=makePaperBook(api,S,shadow),{book,page}=storybook
 // 胡桃夹子的手臂和下颌使用各自的支点
 const nut=group(S,494,0,48);shadow(499,48,322,282)
 cyl(nut,pine,0,12,0,94,24);ring(nut,gold,20,91,3)
 let arms=[]
 for(let j of [-1,1]){
 let x=j*31;cyl(nut,black,x,101,0,25,154);cyl(nut,navy,x,148,0,29,69);cyl(nut,gold,x,102,0,27,9)
 ball(nut,black,x,37,14,29,21,40)
 let arm=group(nut,j*79,279,0);arms.push(arm)
 cyl(arm,red,0,-55,0,19,110);cyl(arm,gold,0,-1,0,25,16);ball(arm,gold,0,7,0,23,13,23);cyl(arm,black,0,-108,0,21,36);cyl(arm,gold,0,-93,0,21,6);ball(arm,cream,0,-136,0,19)
 if(j>0){cyl(arm,gold,11,-91,16,5,315);ball(arm,gold,11,77,16,16)}
 }
 for(let [y,r,h,c] of [[218,61,159,red],[148,63,9,gold],[177,64,29,black],[285,63,12,gold],[351,63,115,0xe6ad74],[416,81,17,black],[470,73,109,black],[522,76,8,gold],[438,75,6,gold]])cyl(nut,c,0,y,0,r,h)
 cube(nut,gold,0,177,63,34,26,6);cube(nut,black,0,177,67,22,15,2)
 for(let y of [202,227,252]){cube(nut,gold,0,y,60,77,5,5);for(let j of [-1,1])ball(nut,gold,j*40,y,51,7)}
 ball(nut,gold,0,480,72,20,25,6);ball(nut,red,0,480,78,12,16,5)
 for(let j of [-1,1]){
 ball(nut,cream,j*62,343,-12,16,56,36)
 ball(nut,cream,j*25,367,58,12,15,6);ball(nut,navy,j*25,368,64,7,10,4)
 ball(nut,black,j*28,387,58,21,6,6).rotation.z=j*.24
 ball(nut,black,j*25,334,65,26,10,6).rotation.z=j*.19;ball(nut,0xbc6147,j*45,348,45,9,9,7)
 }
 ball(nut,0xd68456,0,351,65,9,16,10)
 let jaw=group(nut,0,308,63);cube(nut,0x4d1416,0,305,61,46,37,10);cube(jaw,cream,0,-2,8,42,21,8)
 for(let j=-2;j<=2;j++)cube(jaw,0x7b4f2f,j*8,-2,13,1,20,1)
 cyl(jaw,cream,0,-37,3,26,51,12)
 // 点心和热牛奶
 let plate=group(S,-408,2,432);shadow(-405,442,435,413)
 plate.name="plate";cyl(plate,cream,0,12,0,177,19,142);ring(plate,gold,23,173,3);ring(plate,gold,22,143,1.6)
 let cookies=[]
 for(let i=0;i<4;i++){
 let p=group(plate,i%2?69:-69,32,i>1?76:-64);cookies.push(p)
 let shape=new T.Shape(),tan=0xb76a2d
 if(!i){cyl(p,tan,0,0,0,50,16);for(let k=0;k<7;k++)ball(p,0x562615,Math.sin(k*2.3)*k*6,8,Math.cos(k*2.3)*k*6,5,3,5)}
 if(i===1||i===3){
 if(i===1)for(let k=0;k<10;k++){let a=k*PI/5,r=k%2?31:60;shape.lineTo(r*Math.sin(a),r*Math.cos(a))}
 else{let ps=[[0,64],[32,12],[18,12],[49,-30],[10,-30],[10,-48],[-10,-48],[-10,-30],[-49,-30],[-18,12],[-32,12]];ps.forEach(([x,y])=>shape.lineTo(x,y))}
 let g=new T.ExtrudeGeometry(shape,{depth:13,bevelThickness:3,bevelSize:4,bevelSegments:2});mesh(p,g,tan,0,-7,0).rotation.x=-PI/2
 let glaze=mesh(p,new T.ShapeGeometry(shape),i===1?cream:pine,0,10,0);glaze.rotation.x=-PI/2;glaze.scale.setScalar(.84);ball(p,red,0,12,0,8,4,8)
 }
 if(i===2){ball(p,tan,0,0,-43,22,9,22);ball(p,tan,0,0,0,25,10,35)
 for(let j of [-1,1]){ball(p,tan,j*26,0,-10,29,8,11);ball(p,tan,j*16,0,33,13,8,26).rotation.y=.4*j;ball(p,black,j*8,10,-46,3)}
 for(let z of [-9,4,17])ball(p,cream,0,10,z,4)}
 }
 let cup=group(S,-169,0,485);shadow(-161,492,190,163)
 let glass=new T.MeshPhongMaterial({color:0xffeace,transparent:true,opacity:.22,depthWrite:false})
 cyl(cup,glass,0,80,0,53,157,43);ring(cup,glass,158,53,3);ring(cup,glass,6,42,4)
 let milk=cyl(cup,cream,0,56,0,49,114,42),straw=group(cup,16,103,3);straw.rotation.z=-.23
 cyl(straw,cream,0,0,0,5,207);for(let i=-4;i<6;i++)cyl(straw,red,0,i*18,0,5.3,8)


 // 冬青信匣的局部坐标以盒身原始定位点为参考，安装时重挂精细铁盒模型
 let box=group(S,423,2,271),lid=group(box,0,82,0),envelope=group(box,0,58.45,167)
 lid.name='heartLid'
 const boxShadow=shadow(428,442,440,350)
 function heartShape(scale){
 let p=new T.Shape()
 p.moveTo(0,-62);p.bezierCurveTo(-74,40,-210,-4,-184,-115);p.bezierCurveTo(-161,-201,-61,-270,0,-327);p.bezierCurveTo(61,-270,161,-201,184,-115);p.bezierCurveTo(210,-4,74,40,0,-62)
 return p
 }
 function heart(parent,col,y,depth,scale=1,hollow=false){
 let sh=heartShape()
 if(hollow){
 let inner=sh.getPoints(42).map(pt=>new T.Vector2(pt.x*.9,(pt.y+146)*.9-146));sh.holes.push(new T.Path(inner))
 }
 let part=mesh(parent,new T.ExtrudeGeometry(sh,{depth,bevelThickness:1.5,bevelSize:1.6,bevelSegments:3}),col,0,y,(1-scale)*146);part.rotation.x=-PI/2;part.scale.set(scale,scale,1);return part
 }
 heart(box,0x73111b,2,17);heart(box,gold,10,5);heart(box,0x810e22,16,63,1,true);heart(box,gold,77,4,1,true)
 heart(box,0xc36562,45,11,.91);heart(lid,0x650f23,1,29);heart(lid,gold,27,5);heart(lid,red,32,4,.972);heart(lid,gold,36,2,.91);heart(lid,red,39,2,.893)
 cyl(lid,gold,0,44,148,69,9);cyl(lid,cream,0,50,148,61,6)
 let seal=flat(lid,label('12 · 25','#ffedc8','#871324',210,42),0,54,160,97,48)
 ball(lid,red,0,53,123,10,4,10)
 // Preserve the two indexed room-kit slots formerly occupied by the photo and mat.
 group(lid);group(lid)
 // Reserve the old room-kit slots 1476–1483 until the indexed furniture has been fitted.
 for(let i=0;i<8;i++)group(envelope)
 let stationery
 function mountLetter(){
  envelope.clear()
  stationery=makeStationery(api,envelope)
 }

 bind(carousel,'carousel','旋转木马 · 上发条',[0,242,0])
 bind(nut,'nut','胡桃夹子 · 轻点胸口',[0,269,25])
 bind(book,'book','圣诞立体书 · 翻开或合上',[130,36,-46])
 bind(box,'box','冬青信匣',[0,108,166])
 bind(cup,'milk','喝一口热牛奶',[0,64,0])
 cookies.forEach((obj,i)=>bind(obj,'cookie-'+i,'尝一块曲奇',[0,10,0]))
 bind(envelope,'unfold','拆开信封',[0,10,0])
 let angle=0,raise=0
 function update(t,dt){
 if(game.spin)angle+=dt*.96
 spin.rotation.y=angle;bulb.emissiveIntensity=game.spin?1.35:.035
 horses.forEach((h,i)=>h.position.y=167+Math.sin(angle*3+i*1.7)*14)
 storybook.step(dt)
 let swing=t-game.hit,v=swing<1.4?Math.sin(swing*PI*3)**2*(1-swing/1.4):0
 jaw.position.y=308-18*v;arms.forEach((a,i)=>a.rotation.x=-v*(i?1.48:.93))
 cookies.forEach((p,i)=>p.visible=!game.eaten.has(i));milk.scale.y=lerp(milk.scale.y,game.milk*40,Math.min(1,dt*7));milk.visible=milk.scale.y>.5;milk.position.y=milk.scale.y*.5+6
 let active=cam==='box'&&game.unlock&&['inBox','pickup','inspectEnv','unsealing','private'].includes(modal)
 if(active)raise=clamp(raise+dt*.82)
 else if(stationery.canCloseLid)raise=clamp(raise-dt*.76)
 lid.rotation.x=-smooth(raise)*1.97
 stationery.step(t,dt,active,raise)
 if(cam==='box'&&modal==='closing'&&raise===0&&stationery.canCloseLid)finishBoxClose()
 }
 return {update,storybook,carousel,nut,book,box,boxShadow,cookies,cup,plate,spin,lid,page,mountLetter,get stationery(){return stationery}}
}
