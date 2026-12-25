
const asBytes=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0))
function base64(bytes){
 let str='';for(let i=0;i<bytes.length;i+=24576)str+=String.fromCharCode(...bytes.subarray(i,i+24576));return btoa(str)
}
async function boxKey(pass,salt){
 const raw=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:240000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
let letterTipTimer=0
function clearLetterTip(){
 if(letterTipTimer){clearTimeout(letterTipTimer);letterTipTimer=0}
}
function hideLetterTip(){
 clearLetterTip()
 const tip=$('veil')?.querySelector('.letter-tip')
 if(tip)tip.classList.add('gone')
}
function isBoxStage(m=modal){
 return ['unlocking','liftTin','inspectTin','lowerTin','putTinAway','inBox','pickup','inspectEnv','unsealing','private','closing'].includes(m)
}
function boxView(){
 game.unseal=0;camera('box',promptBox)
}
function promptBox(){
 if(game.unlock){letterHint('liftTin');return}
 dialog('lock','冬青信匣',`<p>${esc(C.box.hint||'输入我们约定的密码。')}</p><label>盒子密码<input id="key" type="password" autocomplete="off" placeholder="输入密码"></label>`,(editing?act('boxEdit','修改设置','edit'):'')+pri('unlock','打开盒子','heart'),'heart','side')
}
async function unlock(){
 if(modal!=='lock')return
 let pass=$('key').value,token=$('key'),b=C.box
 try{
 if(b.cipher){
 if(!crypto.subtle){$('error').textContent='请将礼物下载到本机，用浏览器打开。';return}
 let key=await boxKey(pass,asBytes(b.salt))
 await crypto.subtle.decrypt({name:'AES-GCM',iv:asBytes(b.iv)},key,asBytes(b.cipher))
 }else if(pass!==b.pass)throw Error()
 }catch(e){
  if(token===$('key')){$('error').textContent='密码不对，再试一次吧。';$('key').select();chime([57,54])}
  return
 }
 if(token!==$('key'))return
 game.unlock={ok:true}
 letterHint('unlocking')
}
function letterHint(stage){
 clearLetterTip()
 modal=stage
 const veil=$('veil')
 veil.hidden=false;veil.className='letter-stage'
 if(stage==='inspectTin'){
  html('veil','<div class="letter-ui"><div class="letter-tip" role="status">旋转看冬青信匣</div></div>')
  letterTipTimer=setTimeout(showTinButton,2600)
 }else if(stage==='inBox'){
  html('veil',`<div class="letter-ui">${btn('pickupEnvelope','点击信封拿起','','float letter-hint')}</div>`)
  veil.querySelector('button').focus({preventScroll:true,focusVisible:false})
 }else if(stage==='inspectEnv'){
  html('veil',`<div class="letter-ui"><div class="letter-tip" role="status">拖动信封看看正反面</div>${btn('unfold','点击信封拆开','','float letter-hint')}</div>`)
  veil.querySelector('button').focus({preventScroll:true,focusVisible:false})
  letterTipTimer=setTimeout(hideLetterTip,3800)
 }else if(stage==='private'){
  html('veil',`<div class="letter-ui"><div class="letter-tip" role="status">拖动贺卡看看正反面</div>${btn('turnCard','点击贺卡翻面','','float letter-hint')}</div>`)
  veil.querySelector('button').focus({preventScroll:true,focusVisible:false})
  letterTipTimer=setTimeout(hideLetterTip,3800)
 }else{
  html('veil','')
 }
}
function showTinButton(){
 const tip=$('veil').querySelector('.letter-tip')
 if(modal!=='inspectTin'||!tip||tip.classList.contains('gone'))return
 hideLetterTip()
 letterTipTimer=setTimeout(()=>{
  if(modal!=='inspectTin'||!tip.isConnected)return
  tip.parentElement.innerHTML=btn('openTin','点击盒子打开','','float letter-hint')
  $('veil').querySelector('button').focus({preventScroll:true,focusVisible:false})
  letterTipTimer=0
 },700)
}
function openTin(){
 if(modal==='inspectTin')letterHint('lowerTin')
}
function boxReady(){
 chime([69,72,76,81])
 letterHint('inBox')
}
function pickupEnvelope(){
 if(modal!=='inBox')return
 chime([72,76,79])
 letterHint('pickup')
}
function unfold(){
 if(modal!=='inspectEnv'||game.unseal)return
 game.unseal=time();chime([72,74,79,83])
 letterHint('unsealing')
}
function turnLetter(){
 if(modal==='private'){
  hideLetterTip()
  world.toys.stationery.turnCard()
 }
}
function closeBox(){
 if(!isBoxStage()||modal==='closing')return
 if(modal==='unlocking'){world.toys.tin.finishEarly();return}
 if(['liftTin','inspectTin','lowerTin','putTinAway'].includes(modal)){letterHint('putTinAway');return}
 clearLetterTip()
 game.unseal=0
 world?.toys?.stationery?.beginClose()
 letterHint('closing')
}
function finishBoxClose(){
 if(modal!=='closing')return
 clearLetterTip()
 modal='';$('veil').hidden=true;$('veil').className='';html('veil','')
 camera('table')
}
