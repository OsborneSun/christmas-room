"use strict";
const $=id=>document.getElementById(id), html=(id,s)=>$(id).innerHTML=s,
 esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 W=1672,H=941,PI=Math.PI,tau=PI*2,rand=Math.random,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),
 lerp=(a,b,x)=>a+(b-a)*x, smooth=x=>(x=clamp(x),x*x*(3-2*x)),time=()=>performance.now()/1000
const paths={
 nut:'M6 9 5 3h14l-1 6M4 9h16M6 9v7l3 5h6l3-5V9M9 12v.5m6-.5v.5M12 14c-2 0-2 3-5 2m5-2c2 0 2 3 5 2M10 18h4M12 5v2m-1-1h2',
 bell:'M5 11a7 7 0 1 1 14 0c0 4 2 5 2 6H3c0-1 2-2 2-6ZM9 20q3 4 6 0M12 2v2',
 music:'M9 18V5l12-2v13M9 18a3 3 0 1 1-3-3h3M21 16a3 3 0 1 1-3-3h3M9 9l12-2',
 tree:'M12 2 6 9h3l-5 6h4l-5 5h18l-5-5h4l-5-6h3zM12 20v3',
 gift:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C4 9 4 4 6 3c3-2 6 5 6 5s3-7 6-5c2 1 2 6-6 5',
 star:'M12 1C13 9 15 11 23 12 15 13 13 15 12 23 11 15 9 13 1 12 9 11 11 9 12 1ZM3 2v5M.5 4.5h5',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 letter:'M2 5h20v14H2zM2 6l10 8L22 6M3 18l6-6m6 0 6 6',
 heart:'M12 21 3 12C-3 4 8-1 12 7 16-1 27 4 21 12Z',
 image:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M17 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 edit:'M4 16 18 2l4 4L8 20l-6 2zM15 5l4 4M4 16l4 4',
 close:'M5 5l14 14M5 19 19 5',back:'M21 12H3l7-7M3 12l7 7',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
 play:'M6 3l14 9-14 9z',pause:'M8 4v16M16 4v16',prev:'M19 20 9 12l10-8zM5 4v16',next:'M5 4l10 8-10 8zM19 4v16',full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
 save:'M12 2v14l-6-6m6 6 6-6M3 16v5h18v-5',repeat:'M3 10a9 9 0 1 1 1 7M3 4v6h6',
 fire:'M7 20C0 14 11 10 10 2q6 3 6 10l3-4c6 12-7 17-12 12Z',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 sound:'M3 10h4l6-5v14l-6-5H3zM16 9q3 3 0 6M19 5q7 7 0 14',
 aim:'M12 1v5m0 12v5M1 12h5m12 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0'
}
function icon(k){return k?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`:''}
function btn(a,label='',i='',cls='',title=''){return `<button type="button" data-go="${a}" class="${cls}" ${title?'aria-label="'+esc(title)+'"':''}>${icon(i)}${label}</button>`}
const flo=(a,t,i,c='')=>btn(a,t,i,'float '+c), act=(a,t,i)=>btn(a,t,i,'action'),pri=(a,t,i,c='')=>btn(a,t,i,'primary '+c)
let C=JSON.parse($('data').textContent),studio=null,editing=false,phase='room',cam='room',modal='',menu='',mixPanel=false,hints=false,portrait=false,fold=false,toastId,album=0,doorToken=0,activeFocus
const game={reading:true,gifts:new Set(),spin:false,open:false,bellPlayed:false,bellReturn:'room',eaten:new Set(),milk:3,hit:-99,unlock:null,unseal:0}
let world=null,magic=-100,lightAt=-100;
function toast(t,ms=2500){clearTimeout(toastId);$('notice').textContent=t;$('notice').classList.add('show');toastId=setTimeout(()=>$('notice').classList.remove('show'),ms)}
function layout(){
 portrait=innerWidth/innerHeight<1.04
 $('app').classList.toggle('portrait',portrait)
 layoutLyrics()
 world?.resize()
}
function backView(){
 return cam==='window'?game.bellReturn:cam==='spread'||cam==='box'?'table':'room'
}
function bookClueAvailable(){
 return !game.bellPlayed&&game.open&&world?.toys.storybook.progress===1&&['table','spread'].includes(cam)
}
function camera(k,after){
 world?.live?.stop()
 $('notice').classList.remove('show');menu='';mixPanel=false;cam=k;hints=false;fold=false
 syncJingle();world?.focus(k,after);syncHUD()
}
function dialog(kind,title,body,footer='',ico='star',style=''){
 if(!modal)activeFocus=document.activeElement
 if(mixPanel){mixPanel=false;syncHUD()}
 modal=kind;$('veil').hidden=false;$('veil').className=style.includes('side')?'side':''
 html('veil',`<section class="panel ${style.replace('side','')}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header>${icon(ico)}${esc(title)}${btn('close','','close','close','关闭')}</header>${body}<div class="err" role="alert" id="error"></div>${footer?'<footer>'+footer+'</footer>':''}</section>`)
 $('veil').querySelector('button').focus({preventScroll:true})
}
function dismiss(silent=false){
 if(cam==='box'&&!silent&&isBoxStage()){closeBox();return}
 let box=cam==='box'&&!silent;clearLetterTip();modal='';$('veil').hidden=true;$('veil').className='';html('veil','');
 if(silent){game.unseal=0;world?.toys?.stationery?.resetImmediate()}
 if(box){game.unseal=0;camera('table')}
 if(!silent&&activeFocus?.isConnected)activeFocus.focus({preventScroll:true})
}
function showPhoto(i){
 album=(i+C.photos.length)%C.photos.length
 const target=album
 camera('photo',()=>world?.live?.onArrive(target))
 world?.live?.prepare(target)
}
function clockTick(){
 let now=new Date()
 if($('clock'))html('clock',`<small>${now.toLocaleDateString('en-US',{month:'short',day:'numeric',weekday:'short'})}</small><b>${now.toTimeString().slice(0,5)}</b>`)
 world?.clock(now)
}
function syncHUD(){
 const room=phase==='room',main=room&&cam==='room',desk=cam==='table'
 $('world').inert=!room
 $('app').classList.toggle('hinting',hints)
 $('app').classList.toggle('inroom',room)
 $('app').classList.toggle('cinema',phase==='intro')
 html('topleft',room&&!main?flo('back',backView()==='table'?'回到桌边':'返回全景','back'):studio&&!editing?flo('exit','返回编辑','back','red'):'')
 html('topright',phase==='intro'?flo('replay','重播','repeat')+flo('skip','进入客厅','star'):main&&!editing?flo('read','重读这封信','letter'):room&&cam==='photo'&&world?.live?.hasVideo(album)?world.live.badgeHTML():'')
 const player=scrubbing&&room?document.querySelector('.soundpill-wrap'):null
 if(!player)html('hud',room?(editing&&main?studio.top():'')+soundPillHTML():'')
 syncPlayer(room,main)
 let content=''
 if(room){
 if(main&&editing)content=studio.dock()
 else if(cam==='photo'){
  const p=C.photos[album]||{}
  content=`<div class="bar album" role="group" aria-label="${esc([p.text,p.date].filter(Boolean).join(' · '))}">${btn('prev','上一张')}<small>${album+1} / ${C.photos.length}</small>${btn('next','下一张')}${editing?btn('photoEdit','编辑','edit'):''}${btn('back','收起')}</div>`
 }
 else if(desk)content=`<div class="bar toys">${btn('carousel',game.spin?'停下木马':'旋转木马','music')}${btn('book',game.open?'合上书':'立体书','book')}${game.open?btn('spread','细看书页','eye'):''}${btn('nut','胡桃夹子','nut')}${btn('box','冬青信匣','heart','red')}${editing?btn('boxEdit','设置','edit'):''}${btn('hint','','aim',hints?'on':'','显示互动位置')}</div>`
 else if(cam==='spread')content=`<div class="bar">${btn('book',game.open?'合上书':'翻开书','book')}${editing?btn('other','更换图文','edit'):''}${btn('back','回到桌边','back')}</div>`
 else if(editing&&['frame','sign'].includes(cam))content=studio.closeup()
 else if(main)content=mixControl()+`<div class="bar small">${btn('hint',hints?'隐藏提示':'找找惊喜','aim')}${btn('full','','full','','全屏')}</div>`
 else if(cam==='cat')content=`<div class="bar pet" role="group" aria-label="摸摸小猫">${btn('pet-head','摸摸头')}${btn('pet-body','摸摸身体')}${btn('pet-tail','摸摸尾巴')}</div>`
 }
 html('bookHint',room&&bookClueAvailable()?btn('bell','敲响窗前的铃铛，看看驯鹿和圣诞老人','bell','float book-clue'):'')
 html('dock',content);clockTick()
}
function feature(a){
 if(portrait&&cam==='table'&&['carousel','book','nut'].includes(a))world.aimObject(a)
 switch(a){
 case 'table':camera('table');break
 case 'spread':camera('spread');break
 case 'pet-head':case 'pet-body':case 'pet-tail':if(cam==='cat')pet(a);break
 case 'carousel':game.spin=!game.spin;syncJingle();syncHUD();break
 case 'book':game.open=!game.open;chime(game.open?[67,72,76]:[76,72,67]);syncHUD();break
 case 'nut':game.hit=time();chime([48,60,55]);break
 case 'milk':
 if(!game.milk){toast('牛奶喝完啦，不要贪杯哦！');break}
 game.milk--;chime([67+game.milk*2,72+game.milk]);break
 case 'box':boxView();break
 case 'bell':
 if(cam==='room'||bookClueAvailable()){
  game.bellReturn=cam==='room'?'room':'table'
  game.bellPlayed=true
  world.motion('bell');camera('window')
 }
 break
 case 'lamp':game.reading=!game.reading;chime(game.reading?[72,79]:[79,72]);break
 case 'tree':toggleTree();break
 case 'star':if(cam==='room')toggleOrnaments();break
 case 'sign':case 'frame':camera(a);break
 case 'cat':camera('cat',()=>pet('cat'));break
 case 'cane':case 'snow':case 'globe':case 'lion':case 'teddy':toy(a);break
 default:
 let [id,n]=a.split('-');n=+n
 if(id==='cookie'&&!game.eaten.has(n)){
 const limit=world.toys.cookies.length-1
 if(game.eaten.size<limit){game.eaten.add(n);chime([84,88])}
 if(game.eaten.size===limit)toast('最后一块曲奇，留给'+(C.from||'寄信人')+'吧！')
 }
 if(id==='gift')gift(n)
 if(id==='sock')stocking(n)
 if(id==='photo')showPhoto(n)
 if(id==='go'){
 if(n===13)return boxView()
 camera('table',()=>{if(n===18&&!game.spin)feature('carousel');if(n===12&&!game.open)feature('book');if(n===19)feature('nut')})
 }
 }
}
function handle(a,e){
 if(!['liveMenu','liveOn','liveOff','liveReplay'].includes(a))world?.live?.closeMenu()
 if(!['trackMenu'].includes(a))closeTrackMenu()
 if(a==='trackMenu'){toggleTrackMenu();return}
 if(a==='lyricsMode'){toggleLyricsMode();return}
 if(a==='prevTrack'){prevTrack();return}
 if(a==='nextTrack'){nextTrack();return}
 if(a.startsWith('pickTrack-')){selectTrack(+a.slice(10));return}
 if(a==='liveMenu'){world?.live?.toggleMenu();return}
 if(a==='liveOn'){world?.live?.setMode(album,true);return}
 if(a==='liveOff'){world?.live?.setMode(album,false);return}
 if(a==='liveReplay'){world?.live?.play(album,{force:true});return}
 if(a==='close'){dismiss();return}
 if(a==='back'){if(cam==='box')dismiss();else camera(backView());return}
 if(a==='audio'){musicToggle();return}
 if(a==='read'){letter(true);return}
 if(a==='seal'){unseal();return}
 if(a==='enter'){enter();return}
 if(a==='resume'){finishIntro();return}
 if(a==='skip'){finishIntro();return}
 if(a==='replay'){startIntroMusic();playIntro();return}
 if(a==='hint'){hints=!hints;syncHUD();return}
 if(a==='next'||a==='prev'){showPhoto(album+(a==='next'?1:-1));return}
 if(a==='unlock'){unlock();return}
 if(a==='openTin'){openTin();return}
 if(a==='pickupEnvelope'){pickupEnvelope();return}
 if(a==='unfold'){unfold();return}
 if(a==='turnCard'){turnLetter();return}
 if(a==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>toast('当前浏览器不支持全屏'));return}
 if(studio&&(editing||a==='exit')&&studio.click(a,e))return
 feature(a)
}
document.addEventListener('click',e=>{

 let b=e.target.closest('[data-go]')
 if(e.target===$('veil')&&!$('veil').classList.contains('side')){dismiss();return}
 if(!b)return
 if(!editing&&phase!=='room'&&b.closest('#world'))return
 if(b.classList.contains('pin')&&menu){menu='';syncHUD()}
 
 if(phase==='room'&&aSoundAllowed(b.dataset.go))startSound()
 handle(b.dataset.go,e)
})
$('dock').addEventListener('input',e=>{
 if(e.target.id==='ornamentMix'){
  if(phase==='room')startSound()
  setOrnamentMix(+e.target.value)
 }
})
$('dock').addEventListener('change',e=>{
 if(e.target.id==='ornamentMix'&&editing)studio.save()
})
function aSoundAllowed(a){return !['audio','exit','preview','export','exportMobile','change','close','trackMenu','lyricsMode','prevTrack','nextTrack','musicEdit'].includes(a)&&!a.startsWith('pickTrack-')&&!a.startsWith('tryTrack-')}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(modal)dismiss();else if(trackMenuOpen)closeTrackMenu();else if(world?.live?.isMenuOpen())world.live.closeMenu();else if(phase==='intro'||phase==='reread')finishIntro();else if(menu||mixPanel){menu='';mixPanel=false;syncHUD()}else if(cam!=='room')handle('back');else if(!editing&&studio)studio.exit()}
 if(cam==='photo'&&!modal&&e.target.id!=='musicSeek'&&/^Arrow(Left|Right)$/.test(e.key))showPhoto(album+(e.key==='ArrowRight'?1:-1))
 if(e.key==='Enter'&&modal==='lock')unlock()
 if(e.key==='Tab'&&modal){let all=[...$('veil').querySelectorAll('input:not([hidden]),button:not(:disabled),textarea,select,summary')].filter(b=>b.offsetWidth);let i=all.indexOf(document.activeElement);if(i<0||(e.shiftKey?i===0:i===all.length-1)){e.preventDefault();all[e.shiftKey?all.length-1:0]?.focus()}}
})
addEventListener('resize',()=>{layout();sizeIntro()})
function decorate(){world?.sync()}
function refresh(){document.title=C.title;decorate();syncHUD()}
async function start(){
 if(studio){editing=true;await studio.init()}
 layout()
 // Canvas prints need the numeral fonts loaded before their first draw.
 const digits=Array.from(document.fonts).filter(f=>['TimesDigits','HearthDigits'].includes(f.family)).map(f=>f.load().catch(()=>null))
 await Promise.all([readRoomKit(),...digits])
 world=makeWorld()
 refresh();if(!editing)envelope()
 // Follow local wall time, including minute changes and resuming a sleeping tab.
 let clockTimer
 function syncTime(){
 clearTimeout(clockTimer)
 if(document.hidden)return
 clockTick()
 clockTimer=setTimeout(syncTime,1000-Date.now()%1000)
 }
 document.addEventListener('visibilitychange',syncTime)
 window.addEventListener('pageshow',syncTime)
 syncTime();world.run()
}
