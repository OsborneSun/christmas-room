
const ic=$('intro').getContext('2d')
let sceneStart=0,mtx=[],introTrail=[],foldingPaper=false
const introTime=now=>{
 const wall=now-sceneStart+(C.spell?0:3.0)
 if(C.spell&&phase==='intro'){
  const aud=introAudioTime()
  if(aud!==null&&Math.abs(aud-wall)<.85)return aud
 }
 return wall
}
function sizeIntro(){
 let r=Math.min(1.6,devicePixelRatio);ic.canvas.width=innerWidth*r;ic.canvas.height=innerHeight*r;ic.setTransform(r,0,0,r,0,0)
}
function playIntro(){
 const hadPaper=!!$('story').querySelector('.paper')
 phase='intro';sceneStart=time();foldingPaper=hadPaper&&C.spell
 mtx=Array.from({length:1520},()=>[rand(),rand(),rand(),rand()])
 introTrail=Array.from({length:36},(_,i)=>[i/36,rand(),rand(),rand()])
 sizeIntro()
 $('intro').hidden=false
 drawIntro(sceneStart)
 if(foldingPaper){
  $('story').classList.add('folding')
 }else{
  $('story').classList.remove('folding');html('story','');$('story').hidden=true
 }
 html('message',`<h1>${esc(C.headline)}</h1><b>${esc(C.greet||'TO · '+C.to)}</b><p>${esc(C.blessing)}</p>`)
 $('message').hidden=false;$('message').style.opacity=0
 syncHUD()
}
function rrect(c,x,y,w,h,r){
 r=Math.min(r,w/2,h/2)
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
}
function mixRgb(a,b,u){
 return `rgb(${Math.round(lerp(a[0],b[0],u))},${Math.round(lerp(a[1],b[1],u))},${Math.round(lerp(a[2],b[2],u))})`
}
function boxPose(d){
 // Open warmly to welcome the flying envelope (1.42..2.08), dip gently on catch,
 // pop wide open at 3.55 to launch the pink spiral ribbon, then dissolve cleanly
 // between 4.82..5.46 (after the tail clears the box and BEFORE the 3D tree lights start at 5.52).
 const welcome=smooth((d-1.42)/.66)
 const dip=Math.sin(PI*clamp((d-2.92)/.52))*.32
 const launch=smooth((d-3.55)*1.9)
 const lid=Math.max(welcome*.78-dip,launch)
 const bounce=d>2.88&&d<3.65?1+.085*Math.sin(PI*clamp((d-2.88)/.42))*Math.exp(-2.8*Math.max(0,d-2.88)):1
 const vanish=smooth((d-4.82)/.64)
 const alpha=smooth((d-1.02)/.58)*(1-vanish)
 const shrink=lerp(1,.86,vanish)
 return {lid,bounce,alpha,vanish,shrink}
}
function pinkBoxBack(c,x,y,d,w){
 const {lid,bounce,alpha,shrink}=boxPose(d)
 if(alpha<=.002)return
 const sx=w*bounce*shrink,sy=w*(2-bounce)*shrink
 c.save();c.translate(x,y);c.scale(sx,sy)
 c.globalAlpha=alpha
 // Soft inner cavity shadow so the envelope visibly drops inside the box.
 c.fillStyle='#4f1b38'
 c.fillRect(-32,-47,64,14)
 // Lid opening behind the envelope flight mouth.
 c.save()
 c.shadowColor='#ff83b2';c.shadowBlur=19
 c.translate(lid*30,-51-lid*73);c.rotate(.42*lid)
 c.fillStyle='#ffcfdf';c.fillRect(-38,-7,76,15)
 c.fillStyle='#ffffff';c.fillRect(-8,-7,14,15)
 for(let i of [-1,1]){c.strokeStyle='#fff5f5';c.lineWidth=5;c.beginPath();c.ellipse(i*13,-13,15,7,.45*i,0,tau);c.stroke()}
 c.restore()
 c.restore()
}
function pinkBoxFront(c,x,y,d,w){
 const {bounce,alpha,shrink}=boxPose(d)
 if(alpha<=.002)return
 const sx=w*bounce*shrink,sy=w*(2-bounce)*shrink
 c.save();c.translate(x,y);c.scale(sx,sy)
 c.globalAlpha=alpha;c.shadowColor='#ff83b2';c.shadowBlur=19
 c.fillStyle='#c6658d';c.fillRect(-33,-46,66,53)
 c.fillStyle='#ffbcd3';c.fillRect(-32,-44,40,51)
 c.fillStyle='#fff0f6';c.fillRect(-8,-45,14,52)
 c.restore()
}
function drawEnvelope(c,x,y,ew,eh,{flap,slip,slipAlpha=1,ribbon,seal,alpha,rot,scale}){
 if(alpha<=.002||scale<=.002)return
 c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);c.globalAlpha=alpha
 const x0=-ew/2,y0=-eh/2,rad=Math.max(4,ew*.024),f=smooth(flap)

 // LAYER 1 (Backmost): Open top flap pointing upward BEHIND the letter, plus inner back wall.
 if(f<.5){
  const u=f*2,apexY=lerp(y0-eh*.50,y0,u)
  c.save()
  c.beginPath();c.moveTo(x0+rad*.35,y0+2);c.lineTo(x0+ew-rad*.35,y0+2);c.lineTo(0,apexY);c.closePath()
  const inG=c.createLinearGradient(0,apexY,0,y0)
  inG.addColorStop(0,'#c99c68');inG.addColorStop(.55,'#9a242b');inG.addColorStop(1,'#5e0a13')
  c.fillStyle=inG;c.fill()
  c.strokeStyle='rgba(236,191,123,.55)';c.lineWidth=1.1;c.stroke()
  c.restore()
 }
 // Back crimson velvet body & recessed inner pocket shadow.
 c.save();c.shadowColor='rgba(11,3,0,.58)';c.shadowBlur=ew*.12;c.shadowOffsetY=ew*.035
 const bodyG=c.createLinearGradient(x0,y0,x0+ew,y0+eh)
 bodyG.addColorStop(0,'#7c141c');bodyG.addColorStop(.68,'#4a060d');bodyG.addColorStop(1,'#320207')
 rrect(c,x0,y0,ew,eh,rad);c.fillStyle=bodyG;c.fill()
 c.restore()

 // LAYER 2 (Middle): Folded cream letter sliding DOWN into the pocket—
 // physically IN FRONT OF the open back flap and BEHIND the front pocket wall.
 if(slip<1&&slipAlpha>.005){
  c.save()
  c.globalAlpha*=slipAlpha
  // Clip above the envelope bottom so the letter never pokes out beneath the envelope.
  c.beginPath();c.rect(x0-ew*.05,y0-eh*.95,ew*1.1,eh*1.90);c.clip()
  const lw=ew*.84,lh=eh*.76
  const ly=lerp(y0-eh*.46,y0+eh*.14,smooth(slip))
  const pg=c.createLinearGradient(0,ly,0,ly+lh)
  pg.addColorStop(0,'#fffbed');pg.addColorStop(.75,'#f6ecd5');pg.addColorStop(1,'#e6d2ad')
  c.shadowColor='rgba(18,5,2,.32)';c.shadowBlur=10;c.shadowOffsetY=3
  rrect(c,-lw/2,ly,lw,lh,rad*.7);c.fillStyle=pg;c.fill()
  c.shadowColor='transparent'
  c.strokeStyle='rgba(190,153,88,.72)';c.lineWidth=1.2;c.stroke()
  // Delicate faint calligraphy lines on the folded letter slip.
  c.fillStyle='rgba(115,41,38,.26)'
  for(let k=0;k<4;k++)c.fillRect(-lw*.30,ly+lh*(.22+k*.14),lw*(k===3?.40:.60),Math.max(1.5,eh*.013))
  c.restore()
 }

 // LAYER 3 (Front pocket wall): Physically conceals the lower portion of the sliding letter!
 c.save()
 rrect(c,x0,y0,ew,eh,rad);c.clip()
 // Left & right front pocket wings meet at the V-notch below the top mouth so the letter slides cleanly behind them.
 const notchY=y0+eh*.48
 const wingL=c.createLinearGradient(x0,y0,0,notchY)
 wingL.addColorStop(0,'#8d1a22');wingL.addColorStop(1,'#560810')
 c.beginPath();c.moveTo(x0,y0);c.lineTo(0,notchY);c.lineTo(x0,y0+eh);c.closePath()
 c.fillStyle=wingL;c.fill()
 const wingR=c.createLinearGradient(x0+ew,y0,0,notchY)
 wingR.addColorStop(0,'#83161e');wingR.addColorStop(1,'#4d060e')
 c.beginPath();c.moveTo(x0+ew,y0);c.lineTo(0,notchY);c.lineTo(x0+ew,y0+eh);c.closePath()
 c.fillStyle=wingR;c.fill()
 // Bottom front flap overlapping the side wings.
 const lowG=c.createLinearGradient(0,notchY-eh*.04,0,y0+eh)
 lowG.addColorStop(0,'#981d25');lowG.addColorStop(.55,'#640a13');lowG.addColorStop(1,'#3f0309')
 c.beginPath();c.moveTo(x0,y0+eh);c.lineTo(0,notchY-eh*.05);c.lineTo(x0+ew,y0+eh);c.closePath()
 c.fillStyle=lowG;c.fill()
 // Subtle seam highlights along the pocket folds.
 c.strokeStyle='rgba(236,191,123,.22)';c.lineWidth=1
 c.beginPath();c.moveTo(x0,y0);c.lineTo(0,notchY);c.lineTo(x0+ew,y0);c.stroke()
 c.beginPath();c.moveTo(x0,y0+eh);c.lineTo(0,notchY-eh*.05);c.lineTo(x0+ew,y0+eh);c.stroke()
 // Forest-green satin ribbon band.
 if(ribbon>.01){
  c.save();c.globalAlpha*=smooth(ribbon)
  const ry=y0+eh*.53,rh=eh*.085
  const rg=c.createLinearGradient(0,ry,0,ry+rh)
  rg.addColorStop(0,'#204f33');rg.addColorStop(1,'#0a331d')
  c.fillStyle=rg;c.fillRect(x0,ry,ew,rh)
  c.fillStyle='#bd9a5b';c.fillRect(x0,ry,ew,1.2);c.fillRect(x0,ry+rh-1.2,ew,1.2)
  c.restore()
 }
 // Inner dashed gold trim on the pocket.
 c.save();c.strokeStyle='rgba(255,220,146,.32)';c.lineWidth=1;c.setLineDash([4,4])
 rrect(c,x0+ew*.022,y0+eh*.03,ew*.956,eh*.94,rad*.65);c.stroke();c.restore()
 c.restore()

 // LAYER 4 (Frontmost): Closed triangular flap folding DOWNWARD over the front pocket once f >= 0.5.
 if(f>=.5){
  const u=(f-.5)*2,apexY=lerp(y0,y0+eh*.63,u)
  c.save();rrect(c,x0,y0,ew,eh,rad);c.clip()
  c.shadowColor='rgba(16,2,4,.5)';c.shadowBlur=12*u;c.shadowOffsetY=4*u
  c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+ew,y0);c.lineTo(0,apexY);c.closePath()
  const flG=c.createLinearGradient(x0,y0,x0+ew*.4,apexY)
  flG.addColorStop(0,'#b93432');flG.addColorStop(.53,'#80141d');flG.addColorStop(1,'#470008')
  c.fillStyle=flG;c.fill()
  c.strokeStyle='rgba(236,191,123,.4)';c.lineWidth=1;c.stroke()
  // Warm gold recipient title & postage stamp on the closed front flap.
  if(u>.55){
   c.save();c.globalAlpha*=smooth((u-.55)/.45)
   c.fillStyle='#ffe3ab';c.textAlign='center';c.textBaseline='middle'
   c.font=`600 ${Math.max(9,ew*.043)}px TimesDigits,HearthDigits,Georgia,"Songti SC",SimSun,serif`
   c.fillText('To · '+C.to,0,y0+eh*.25,ew*.66)
   c.save();c.translate(x0+ew*.89,y0+eh*.17);c.rotate(.1)
   const sw=ew*.092,sh=eh*.165
   c.fillStyle='#fff0cc';c.fillRect(-sw/2,-sh/2,sw,sh)
   c.strokeStyle='#c28d63';c.lineWidth=1.2;c.strokeRect(-sw/2,-sh/2,sw,sh)
   c.fillStyle='#264d35';c.beginPath();c.moveTo(0,-sh*.3);c.lineTo(-sw*.26,sh*.12);c.lineTo(sw*.26,sh*.12);c.closePath();c.fill()
   c.restore()
   c.restore()
  }
  c.restore()
 }
 // Outer gold border: while open (f < 0.5), leave the top mouth open so no line crosses in front of the letter!
 c.strokeStyle='#ecbf7b';c.lineWidth=1.3
 if(f<.5){
  c.beginPath()
  c.moveTo(x0,y0+rad);c.lineTo(x0,y0+eh-rad);c.arcTo(x0,y0+eh,x0+rad,y0+eh,rad)
  c.lineTo(x0+ew-rad,y0+eh);c.arcTo(x0+ew,y0+eh,x0+ew,y0+eh-rad,rad);c.lineTo(x0+ew,y0+rad)
  c.stroke()
 }else{
  rrect(c,x0,y0,ew,eh,rad);c.stroke()
 }
 // Gold wax seal blooming onto the closed flap tip.
 if(seal>.01){
  const s=smooth(seal),pop=s+.14*Math.sin(PI*s)
  const sr=ew*.085*pop,sy=y0+eh*.555
  c.save();c.translate(0,sy);c.globalAlpha*=s
  c.shadowColor='rgba(255,199,85,.55)';c.shadowBlur=18
  const wg=c.createRadialGradient(-sr*.28,-sr*.32,sr*.1,0,0,sr)
  wg.addColorStop(0,'#fff2ae');wg.addColorStop(.62,'#d39a3e');wg.addColorStop(1,'#945321')
  c.fillStyle=wg;c.beginPath();c.arc(0,0,sr,0,tau);c.fill()
  c.strokeStyle='#f1c56e';c.lineWidth=1.5;c.beginPath();c.arc(0,0,sr*.76,0,tau);c.stroke()
  c.fillStyle='#78470a';c.beginPath();c.moveTo(0,-sr*.42);c.lineTo(-sr*.34,sr*.26);c.lineTo(sr*.34,sr*.26);c.closePath();c.fill()
  c.restore()
 }
 c.restore()
}
function drawIntro(now){
 let t=introTime(now),w=innerWidth,h=innerHeight,c=ic
 const triggerAt=Number.isFinite(C.introCue)&&C.introCue>0?C.introCue:18
 if(phase==='intro'&&!introCrossfaded&&t>=triggerAt){
  switchToRoomMusic({outDur:1.15,inDur:1.55})
 }
 if(t>25.4){finishIntro();return}
 const ew=Math.min(w*.82,h*.54,440),eh=ew/1.52,startY=h*.49
 // Smoothly fold the DOM letter card directly into the exact rectangle of the cream slip above the envelope mouth.
 if(foldingPaper){
  const paper=$('story').querySelector('.paper')
  if(!paper||t>=.28){
   foldingPaper=false;$('story').classList.remove('folding');html('story','');$('story').hidden=true
  }else{
   const u=smooth(t/.26)
   const pw=paper.offsetWidth||480,ph=paper.offsetHeight||400
   const targetW=ew*.84,targetH=eh*.76
   // Target center of the canvas slip at slip=0: startY - eh/2 - eh*0.46 + targetH/2 = startY - eh*0.58.
   const targetCenterY=startY-eh*.58
   const dy=(targetCenterY-h*.5)*u
   paper.style.transform=`perspective(960px) translateY(${dy}px) scale(${lerp(1,targetW/pw,u)},${lerp(1,targetH/ph,u)})`
   paper.style.opacity=String(1-smooth((t-.18)/.09))
  }
 }
 c.clearRect(0,0,w,h)
 if(t<8){
  // Smoothly morph the backdrop from #story's exact burgundy velvet into WebGL curtain's night sky (zero flash).
  const nightMix=smooth((t-.12)/2.35)
  const skyAlpha=1-smooth((t-5.64)/1.14)
  c.save();c.globalAlpha=skyAlpha
  let g=c.createRadialGradient(w*.5,h*lerp(.48,.5,nightMix),16,w*.5,h*lerp(.48,.5,nightMix),Math.max(w,h)*.72)
  g.addColorStop(0,mixRgb([96,35,39],[25,7,28],nightMix))
  g.addColorStop(lerp(.34,.36,nightMix),mixRgb([53,18,32],[14,5,18],nightMix))
  g.addColorStop(lerp(.69,.70,nightMix),mixRgb([22,13,25],[7,3,11],nightMix))
  g.addColorStop(1,mixRgb([9,7,14],[3,2,8],nightMix))
  c.fillStyle=g;c.fillRect(0,0,w,h)
  const starFade=smooth((t-.35)/1.4)
  for(let [a,b,j,z] of mtx.slice(0,240)){
   c.fillStyle='rgba(255,214,226,'+(starFade*(.36+.25*Math.sin(t+j*8)))+')'
   c.fillRect(a*w,(b*h-t*6+h)%h,z*2,z*2)
  }
  c.restore()
  let units=Math.min(w/1180,h/760),x0=w*.5,base=h*.86,boxScale=Math.max(.72,units)
  const boxMouthY=base-46*boxScale
  const bp=boxPose(t)
  // 1. Back layer of pink gift box (cavity + opening lid), dissolving cleanly before the 3D tree lights appear at 5.52.
  if(t>1.0&&t<5.6){
   c.save();c.globalCompositeOperation='lighter'
   glow(c,x0,base-35*boxScale,118*boxScale,'#ff94cb',.56*bp.alpha)
   c.restore()
   pinkBoxBack(c,x0,base,t,boxScale)
  }
  // 2. Crimson envelope receiving the tucked letter, folding shut, sealing, then flying into the open gift box.
  if(C.spell&&t<3.25){
   const envIn=smooth((t-.14)/.20)
   const slipAlpha=foldingPaper?smooth((t-.16)/.10):envIn
   const slip=clamp((t-.28)/.38)
   const envRise=(1-smooth((t-.14)/.24))*36*units
   // Flap waits until the letter is safely tucked inside before folding shut (0.62..1.10).
   const flap=clamp((t-.62)/.48)
   const ribbon=clamp((t-.90)/.26)
   const seal=clamp((t-.98)/.28)
   const fly=clamp((t-1.32)/1.62)
   const lift=Math.sin(PI*clamp(fly/.22))*(-32*units)
   const flight=smooth(clamp((fly-.10)/.90))
   const ex=x0+Math.sin(PI*flight)*Math.min(w*.095,96)
   const ey=lerp(startY+envRise,boxMouthY+18*boxScale,Math.pow(flight,1.18))+lift*(1-flight)
   const escale=lerp(.95,1,envIn)*lerp(1,.13*boxScale/(ew/420),Math.pow(flight,.85))
   const erot=Math.sin(PI*flight)*.24-Math.sin(PI*clamp(fly/.26))*.07
   const envAlpha=envIn*(1-smooth((t-2.84)/.22))
   if(fly>.04&&t<3.22){
    c.save();c.globalCompositeOperation='lighter'
    for(const [off,r1,r2,r3] of introTrail){
     const pf=fly-off*.28
     if(pf<=.04||pf>1)continue
     const pFlight=smooth(clamp((pf-.10)/.90))
     const px=x0+Math.sin(PI*pFlight)*Math.min(w*.095,96)+(r1-.5)*22*(1-pFlight*.5)
     const py=lerp(startY,boxMouthY+12*boxScale,Math.pow(pFlight,1.18))+(r2-.5)*18
     const fade=(1-off)*(1-smooth((t-2.88)/.34))
     c.fillStyle=r3>.45?'#ffbfd9':'#ffe49e'
     c.globalAlpha=fade*.85
     const sz=1.5+r3*2.4
     c.fillRect(px,py,sz,sz)
    }
    c.restore()
   }
   c.save()
   if(flight>.62){c.beginPath();c.rect(0,0,w,boxMouthY+3*boxScale);c.clip()}
   drawEnvelope(c,ex,ey,ew,eh,{flap,slip,slipAlpha,ribbon,seal,alpha:envAlpha,rot:erot,scale:escale})
   c.restore()
   if(t>1.02&&t<1.62){
    c.save();c.globalCompositeOperation='lighter'
    const gl=Math.sin(PI*clamp((t-1.02)/.60))**2
    glow(c,ex,ey+eh*.055*escale,68*units,'#ffd882',.68*gl)
    c.restore()
   }
  }
  // 3. Front wall of pink gift box + catch sparkle puff + dissolve sparkles + pink magic spiral fountain.
  if(t>1.0&&t<8){
   if(t<5.6)pinkBoxFront(c,x0,base,t,boxScale)
   c.save();c.globalCompositeOperation='lighter'
   if(t>2.78&&t<3.55){
    const puff=clamp((t-2.78)/.77),s=Math.sin(PI*puff)
    glow(c,x0,boxMouthY,92*boxScale*(.7+.5*puff),'#ffd2e6',.85*s*s)
    for(let j=0;j<18;j++){
     const ang=-PI*.12-PI*.76*(j/17),dist=(24+68*smooth(puff))*boxScale
     c.fillStyle=j%2?'#ffe6a6':'#ffadd0';c.globalAlpha=(1-puff)*.9
     c.fillRect(x0+Math.cos(ang)*dist,boxMouthY+Math.sin(ang)*dist*.85,2.4,2.4)
    }
   }
   // Soft rising stardust mist as the empty gift box dissolves away before the 3D tree appears.
   if(t>4.80&&t<5.65){
    const dv=clamp((t-4.80)/.85)
    for(let j=0;j<26;j++){
     const [r1,r2,r3]=mtx[j]
     const px=x0+(r1-.5)*86*boxScale*(1+dv*.55)
     const py=base-24*boxScale-(r2*44+dv*82)*boxScale
     c.fillStyle=r3>.4?'#ffbfd9':'#ffe9b8'
     c.globalAlpha=Math.sin(PI*dv)*.85*(1-dv*.45)
     const sz=1.4+r3*2.2
     c.fillRect(px,py,sz,sz)
    }
   }
   let k=clamp((t-3.8)/3.2)
   for(let j=0;j<650;j++){let p=k-j/1900;if(p<0)continue
    let x=x0+Math.sin(p*22)*w*.104*Math.sin(PI*p),y=base-p*h*.58
    if(!j)glow(c,x,y,41,'#ffb7d7',1-smooth(t-7))
    c.fillStyle='#ffc5dc';c.globalAlpha=(1-j/650)*(1-smooth(t-7));c.fillRect(x+rand()*9,y+rand()*7,2,2)
   }
   c.restore()
  }
 }
 c.globalCompositeOperation='source-over';c.globalAlpha=1
 $('message').style.opacity=smooth(t-13.8)*(1-smooth(t-17.85))
}
function finishIntro(){
 const wasIntro=phase==='intro'
 foldingPaper=false;$('story').classList.remove('folding')
 world?.resetEntrance();phase='room';html('story','');$('intro').hidden=true;$('message').hidden=true;$('story').hidden=true;mtx=[];introTrail=[];
 syncJingle()
 if(wasIntro)switchToRoomMusic()
 syncHUD()
}
function enter(){stopVoice();if(C.intro){chime([72,76,79,84],.085,.65);startIntroMusic();playIntro()}else{finishIntro();switchToRoomMusic()}}
function envelope(){
 doorToken++;resetSound();foldingPaper=false;phase='seal';camera('room');$('story').classList.remove('folding');$('story').hidden=false;$('message').hidden=true;$('intro').hidden=true
 let dust='<div class="dust">'+Array.from({length:64},()=>`<i style="width:${2+rand()*3}px;aspect-ratio:1;left:${rand()*100}%;top:${rand()*100}%;animation-delay:-${rand()*8}s"></i>`).join('')+'</div>'
 html('story',dust+`<button class="mail" data-go="seal" aria-label="轻触火漆印，拆开圣诞信"><span>✧　MERRY CHRISTMAS　✧</span><strong>To · ${esc(C.to)}</strong><div class="stamp">${icon('tree')}DEC 25</div><em></em><b>${icon('tree')}</b><small>DECEMBER 25</small></button>`)
}
function unseal(){
 if(phase!=='seal')return
 phase='opening';let id=++doorToken
 soundInit();chime([72,76,79,84]);speak()
 let mail=document.querySelector('.mail');mail.animate([{scale:1,opacity:1},{scale:1.17,opacity:0}],{duration:680,fill:'forwards'})
 setTimeout(()=>{if(doorToken===id)letter(false)},700)
}
function letter(reread){
 foldingPaper=false;$('story').classList.remove('folding')
 phase=reread?'reread':'letter';syncJingle();syncHUD();$('story').hidden=false
 html('story',`<article class="paper"><div class="eyebrow">✦　MERRY CHRISTMAS LETTER　✦</div><h2>${esc(C.heading)}</h2><strong>${esc(C.to)}：</strong><div class="prose">${esc(C.letter)}</div><div class="autograph">—— ${esc(C.from)}</div><div class="center">${reread?pri('resume','回到客厅','back'):pri('enter','推门进入我们的圣诞客厅','star')}</div></article>`)
}
