// Print masters for the pop-up book. All graphics are generated locally; the
// very same canvases provide the cut profiles and the editable previews.
function paintStory(c,key,img=null,content=C){
 const cfg=content.popup,slot=cfg[key]
 const [w,h]=({sky:[1200,560],village:[1200,310],forest:[1200,232],guest:[400,440],
 cover:[540,662],left:[530,644],right:[530,644]})[key]
 c.scale(c.canvas.width/w,c.canvas.height/h)
 c.lineJoin=c.lineCap='round'
 let seed=7293
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const cream='#fff6df',snow='#fef9e8',gold='#e2b559',red='#a72328',ink='#49312b'
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function path(d,color,edge=null,width=1){
 const p=new Path2D(d)
 if(color){c.fillStyle=color;c.fill(p)}
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
 }
 function oval(x,y,a,b,color,stroke='',size=1){
 c.beginPath();c.ellipse(x,y,a,b,0,0,tau)
 if(color){c.fillStyle=color;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke()}
 }
 const dot=(x,y,r,col)=>disk(c,x,y,r,col)
 function fade(y,b,a,z){
 const g=c.createLinearGradient(0,y,0,b);g.addColorStop(0,a);g.addColorStop(1,z);return g
 }
 function move(x,y,s,fn){
 c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()
 }
 function insert(x,y,bw,bh){
 const k=(slot.fit==='contain'?Math.min:Math.max)(bw/img.width,bh/img.height)
 const iw=img.width*k,ih=img.height*k
 c.save();c.beginPath();c.rect(x,y,bw,bh);c.clip()
 const baseAligned=slot.fit==='contain'&&key!=='cover'
 c.drawImage(img,x+(bw-iw)/2,y+(bh-ih)*(baseAligned?1:.5),iw,ih);c.restore()
 }
 function fir(x,y,height,k=0){
 move(x,y,height/100,()=>{
 rect(-3,-30,6,30,'#714638')
 const pair=[['#1e5145','#10392f'],['#386b62','#214c43'],['#67887c','#40645d'],['#94aca0','#708f87']][k]
 for(let i=0;i<4;i++){
 const r=29-i*5,t=-8-i*19,top=-58-i*14
 c.beginPath();c.moveTo(0,top);c.quadraticCurveTo(r*.41,t-12,r,t)
 c.lineTo(r*.36,t-1);c.lineTo(r*.55,t+3);c.lineTo(0,t+1);c.lineTo(-r*.5,t+5);c.lineTo(-r*.38,t);c.lineTo(-r,t+1);c.quadraticCurveTo(-r*.48,t-14,0,top)
 c.fillStyle=pair[0];c.fill()
 c.beginPath();c.moveTo(0,top);c.lineTo(r,t);c.lineTo(0,t+1);c.fillStyle=pair[1];c.fill()
 c.beginPath();c.moveTo(0,top);c.lineTo(r*.72,t-10);c.lineTo(r*.12,t-17);c.lineTo(0,t-12);c.lineTo(-r*.26,t-16);c.lineTo(-r*.84,t-8)
 c.closePath();c.fillStyle=k>1?'#ccdcd3':'#f9f8e7';c.fill()
 }
 })
 }
 function cottage(x,y,l,paint){
 move(x,y,l,()=>{
 rect(-70,-69,144,69,paint);rect(12,-69,62,69,'#673b31')
 rect(35,-120,15,63,'#a35534');rect(31,-121,23,8,snow)
 path('M-85 -65 L-28 -126 L49 -126 L90 -64Z','#4d3930')
 path('M-28 -126 L50 -126 L94 -64 L9 -65Z','#b1d1d1')
 path('M-70 -62 L-29 -111 L12 -62Z',paint)
 path('M-86 -62 L-29 -123 L21 -64 M-28 -123 L49 -123 L93 -65 M19 -64 L92 -64',null,snow,10)
 for(const [u,v] of [[-59,-45],[-15,-45],[24,-45],[48,-45],[-36,-83]]){
 glow(c,u+7,v+10,28,'#ffc449',.46)
 rect(u-2,v-2,18,24,'#4a2f27');rect(u,v,14,20,'#ffd777')
 rect(u+6,v,2,20,'#985228');rect(u,v+8,14,2,'#985228')
 }
 rect(-40,-29,17,29,'#4d392d');dot(-35,-12,1.8,gold)
 rect(-72,-2,151,5,snow)
 })
 }
 function panorama(){
 rect(0,0,1200,560,fade(0,495,'#0b3042','#33766c'))
 glow(c,803,103,162,'#ffeab6',.38)
 dot(803,103,56,'#fff3ba');dot(803,103,49,'#fff9df')
 for(let i=0;i<162;i++){
 const x=rand()*1200,y=rand()*330
 if(i%12===0)flare(c,x,y,6+rand()*9)
 else dot(x,y,rand()*2.6+.9,'#fff3d8')
 }
 path('M0 272 Q180 191 382 274 T724 248 T1200 257 L1200 560 H0Z','#719c91')
 for(let i=0;i<87;i++)fir(i*14,310+38*Math.sin(i*.21),32+rand()*71,2)
 path('M0 310 Q255 255 491 333 Q788 234 1200 294 V560 H0Z','#c3d9d2')
 for(let i=0;i<32;i++)fir(i*39,365+Math.sin(i*.65)*35,49+rand()*74,1)
 path('M0 303 Q270 379 620 357 T1200 335 V560 H0Z','#fffae9')
 for(const [x,y,r] of [[98,421,.8],[249,397,.7],[361,391,.48],[891,416,.7],[1051,373,.86]])cottage(x,y,r,'#ae522a')
 for(let i=0;i<17;i++)fir(i*79,471+rand()*39,87+rand()*85,i%2)
 path('M0 411 Q256 483 520 433 Q755 392 1200 444 L1200 560 H0Z',fade(420,550,snow,'#bdd9d7'))
 }
 function sky(){
 const shape=new Path2D()
 shape.moveTo(0,560);shape.lineTo(0,191)
 for(let i=0;i<16;i++){
 const y=x=>11+181*(1-Math.sqrt(Math.max(0,1-(x/600-1)**2)))
 const x=75*i
 shape.quadraticCurveTo(x+37.5,y(x+37.5)-18,x+75,y(x+75))
 }
 shape.lineTo(1200,560);shape.closePath()
 c.save();c.clip(shape)
 if(img){rect(0,0,w,h,'#224439');insert(0,0,w,h)}
 else panorama()
 c.strokeStyle='#f6d795';c.lineWidth=8;c.stroke(shape)
 c.restore()
 }
 function village(){
 for(let j=0;j<38;j++)fir(5+j*33,189+35*Math.cos(j*.4),54+rand()*105,1+j%2)
 path('M0 180 Q225 148 477 194 Q745 124 1200 160 V310 H0Z','#d5e7e2')
 for(const [x,y,s] of [[74,205,187],[186,229,132],[353,247,202],[392,214,155],[922,219,145],[1108,208,187]])fir(x,y,s,1)
 cottage(250,241,1.14,'#ae3823');cottage(426,235,.63,'#ce843a')
 cottage(576,214,1.38,'#aa6332');cottage(1030,222,.87,'#aa382a')
 for(const [x,y,s] of [[107,260,245],[166,266,162],[458,262,151],[702,245,141],[884,263,194],[1136,233,228]])fir(x,y,s)
 path('M0 226 Q233 194 550 244 Q840 275 1200 193 V310 H0Z',fade(221,310,snow,'#a8cbc9'))
 path('M413 289 Q472 241 553 228 Q517 245 500 291Z','#e2c99e')
 }
 function foreground(){
 for(const [x,z,r] of [[51,222,121],[116,223,210],[181,226,150],[258,226,101],[916,207,83],[1000,221,129],[1087,225,212],[1151,221,118]])fir(x,z,r,0)
 path('M0 201 Q126 168 280 212 Q671 230 942 212 Q1081 161 1200 202 V232 H0Z',snow)
 for(const [x,y,l] of [[300,219,1],[354,220,.78],[954,209,.85]]){
 move(x,y,l,()=>{
 path('M-19 -31 L-19 0 M20 -32 L31 -2 M-13 -20 L-5 0 M15 -23 L9 0 M24 -29 L40 -61 M41 -65 L37 -84 M42 -68 L56 -81',null,'#75472d',5)
 oval(0,-30,33,16,'#b46a39');oval(38,-57,15,10,'#b46a39')
 dot(52,-56,4,red);dot(41,-60,2,ink);dot(-29,-34,6,snow)
 path('M22 -40 L38 -32',null,red,7)
 })
 }
 }


 function santa(){
 const coat=fade(165,399,'#e8432f','#92202c')
 // Separate boots, parcel sack, raised mitten and fur trim.
 oval(198,430,163,9,'#fff9ec')
 path('M142 337 L193 341 L182 410 Q164 438 99 426 Q88 403 133 398Z M225 341 L270 330 L298 394 Q344 385 339 416 Q322 434 269 427Z','#312c2d','#edd8ab',4)
 path('M82 199 Q42 149 68 155 L97 165 L125 144 Q135 155 112 194 C235 337 141 380 78 372 Q-38 364 82 199Z','#a36936','#f4d8a1',5)
 path('M77 205 L117 180 M61 180 L109 170',null,gold,7)
 path('M245 229 Q291 222 329 159 L368 197 Q324 274 268 279Z',coat,'#fff3cd',6)
 path('M328 168 Q316 125 339 141 L345 148 Q369 104 388 129 Q410 156 362 188Z','#884039','#ffeacc',5)
 path('M325 159 L365 191',null,cream,28)
 path('M143 207 Q203 177 247 200 Q291 242 292 353 Q208 382 111 354 Q110 269 143 207Z',coat,'#fff0cb',6)
 path('M121 347 Q196 365 287 346',null,'#fff2cf',22)
 path('M120 286 Q207 307 285 282 L290 312 Q209 336 116 313Z','#402726')
 rect(193,289,47,37,gold);rect(201,296,31,22,'#684032')
 path('M124 219 L96 241 Q63 293 91 308 Q141 331 162 251Z','#c63226')
 oval(110,298,29,12,cream);oval(104,318,25,23,'#6f3426')
 path('M102 140 Q64 105 46 153 L71 77 Q103 5 207 20 Q266 29 280 113Z',coat,'#fff4dc',5)
 path('M91 99 Q115 31 196 39',null,'#f8764a',8)
 dot(53,148,28,'#fffcdf')
 for(const [x,y,r] of [[132,154,43],[145,194,37],[180,219,41],[216,229,39],[252,214,38],[272,191,34],[276,156,34]])dot(x,y,r,cream)
 oval(205,147,77,67,'#f4b77e')
 for(const x of [166,241]){
 dot(x,145,8,ink);dot(x+2,142,2.5,snow)
 oval(x+(x<200?-7:7),165,16,9,'#e7825e')
 oval(x,127,17,5,cream)
 }
 oval(208,187,17,14,'#873123')
 path('M207 165 Q190 154 168 174 Q149 190 138 170 Q155 217 207 181 Q254 207 273 167 Q254 181 244 172 Q226 155 207 165Z','#fffef0')
 oval(206,161,17,13,'#dd6a4a')
 path('M117 117 Q178 82 280 104',null,'#fffae6',38)
 for(let i=0;i<8;i++)dot(120+22*i,115-Math.sin(i*.38)*16,20,cream)
 }
 function cover(){
 rect(0,0,w,h,fade(0,h,'#962739','#571321'))
 for(const [s,l] of [[18,4],[29,1.8],[37,1]]){
 c.strokeStyle=gold;c.lineWidth=l;c.strokeRect(s,s,w-2*s,h-2*s)
 }
 for(const x of [59,481])for(const y of [60,598])flare(c,x,y,19)
 for(let i=0;i<82;i++){
 const a=tau*i/82;oval(270+193*Math.cos(a),248+191*Math.sin(a),i%2?3:5,3,gold)
 }
 oval(270,248,182,182,cream,gold,7)
 c.save();c.beginPath();c.arc(270,248,174,0,tau);c.clip()
 if(img){
 const r=slot.fit==='contain'?123:174
 insert(270-r,248-r,2*r,2*r)
 }else{
 c.translate(67,74);c.scale(.38,.62);panorama()
 cottage(535,455,1.26,'#bc432a')
 }
 c.restore()
 const line=(s,y,font,fill)=>{c.font=font.replace('px ','px TimesDigits,HearthDigits,');c.textAlign='center';c.fillStyle=fill;c.fillText(s,270,y,427)}
 line(cfg.heading,499,'italic bold 48px Georgia,serif','#ffda82')
 line(content.book,553,'bold 30px KaiTi,serif',cream)
 line(cfg.foot,606,'19px Georgia,serif',gold)
 }
 function page(left){
 const g=c.createLinearGradient(0,0,w,0)
 g.addColorStop(0,left?'#f5dda9':'#bf915b');g.addColorStop(.12,'#fff2cf')
 g.addColorStop(.87,'#fff2cf');g.addColorStop(1,left?'#c49a64':'#f6dfb1')
 rect(0,0,w,h,g)
 c.strokeStyle='#b68a49';c.lineWidth=2;c.strokeRect(17,17,w-34,h-34)
 c.save();c.beginPath();c.rect(20,20,w-40,408);c.clip()
 rect(20,20,w-40,408,fade(20,408,'#61949a','#fffbdf'))
 for(let i=0;i<30;i++)fir(rand()*w,240+rand()*149,38+rand()*110,2)
 path('M0 348 Q170 392 343 339 Q450 315 530 352 V436 H0Z','#fffbe9')
 for(let i=0;i<8;i++)fir((left?46:480)+(rand()-.5)*48,176+rand()*223,58+rand()*119,1)
 for(let i=0;i<18;i++)dot(rand()*w,rand()*316,3,snow)
 c.restore()
 const x=left?292:256
 path('M104 461 H231 M299 461 H426',null,'#b18348',2)
 oval(265,461,6,6,'#9b2621')
 for(const j of [-1,1])oval(265+j*16,461,8,3,'#3b6750')
 const text=left?cfg.left:content.page
 const linesAt=size=>{
 c.font='bold '+size+'px TimesDigits,HearthDigits,KaiTi,STKaiti,SimSun,serif'
 const lines=[]
 for(const paragraph of text.split('\n')){
 let line=''
 for(const ch of paragraph){
 if(line&&c.measureText(line+ch).width>406){lines.push(line);line=''}
 line+=ch
 }
 lines.push(line)
 }
 return lines
 }
 let size=35,lines=linesAt(size)
 while(lines.length*size*1.18>138&&size>10)lines=linesAt(--size)
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#582b1f'
 const spacing=Math.min(size*1.2,138/lines.length)
 // Place one emphasis mark under each character, including across automatic line wraps.
 const joined=lines.join('')
 let start=0
 lines.forEach((t,j)=>{
  const y=544+(j-(lines.length-1)/2)*spacing,width=c.measureText(t).width
  c.fillStyle='#582b1f';c.fillText(t,x,y,408)
  for(let i=0;i<t.length;i++){
   const n=start+i
   if(joined.slice(n,n+2)!=='窗前'&&joined.slice(n-1,n+1)!=='窗前')continue
   const dx=c.measureText(t.slice(0,i)).width+c.measureText(t[i]).width/2-width/2
   c.fillStyle='#a41e22';c.beginPath();c.arc(x+dx,y+size*.59,size*.103,0,2*Math.PI);c.fill()
  }
  start+=t.length
 })
 }
 if(key==='cover')cover()
 else if(key==='left'||key==='right')page(key==='left')
 else if(key==='sky'&&(!img||slot.fit==='cover'))sky()
 else if(img)insert(0,0,w,h)
 else if(key==='village')village()
 else if(key==='guest')santa()
 else if(key==='forest')foreground()
 // Fine, reproducible print grain only on the drawn paper.
 if(!img){
 c.globalCompositeOperation='source-atop'
 for(let i=0;i<4500;i++)rect(rand()*w,rand()*h,1+rand()*2,1.6,i%2?'#ffedab25':'#64321a1c')
 }
}

