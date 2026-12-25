
const liveIconSvg=liveOn=>`<svg class="live-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2" stroke-dasharray="2.1 2.6" class="live-outer"/><circle cx="12" cy="12" r="5.6" class="live-mid"/><circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none" class="live-dot"/>${liveOn?'':'<path d="M4.2 4.2 19.8 19.8" stroke-width="2"/>'}</svg>`

const MP4_BOX_TYPES=new Set(['ftyp','free','skip','wide','mdat','moov','moof','mfra','meta','udta','uuid','pdin','styp','sidx','emsg','prft','edts'])
const STILL_BRANDS=new Set(['heic','heix','hevc','hevx','mif1','msf1','avif','avis'])

function readU32BE(bytes,pos){
 return ((bytes[pos]<<24)|(bytes[pos+1]<<16)|(bytes[pos+2]<<8)|bytes[pos+3])>>>0
}
function ascii4(bytes,pos){
 return String.fromCharCode(bytes[pos],bytes[pos+1],bytes[pos+2],bytes[pos+3])
}
function isAscii4(bytes,pos){
 for(let k=0;k<4;k++){const c=bytes[pos+k];if(c<0x20||c>0x7e)return false}
 return true
}
function walkMp4From(bytes,start){
 if(start<0||start+16>bytes.length)return null
 const firstSize=readU32BE(bytes,start)
 if(firstSize<16||firstSize>128||start+firstSize>bytes.length)return null
 if(ascii4(bytes,start+4)!=='ftyp'||!isAscii4(bytes,start+8))return null
 const major=ascii4(bytes,start+8)
 if(STILL_BRANDS.has(major))return null
 let pos=start,hasMoov=false,hasMdat=false,boxes=0
 while(pos+8<=bytes.length){
  let sz=readU32BE(bytes,pos)
  if(!isAscii4(bytes,pos+4))break
  const type=ascii4(bytes,pos+4)
  if(boxes>0&&type==='ftyp')break
  if(!MP4_BOX_TYPES.has(type))break
  if(sz===1){
   if(pos+16>bytes.length)break
   const hi=readU32BE(bytes,pos+8),lo=readU32BE(bytes,pos+12)
   sz=hi*4294967296+lo
  }else if(sz===0){
   sz=bytes.length-pos
  }
  if(sz<8||pos+sz>bytes.length)break
  if(type==='moov')hasMoov=true
  if(type==='mdat')hasMdat=true
  pos+=sz;boxes++
 }
 if(!hasMoov||!hasMdat||pos-start<1024)return null
 return {start,end:pos,bytes:bytes.subarray(start,pos),mime:'video/mp4'}
}
function parseMotionPhoto(buffer){
 const bytes=buffer instanceof Uint8Array?buffer:new Uint8Array(buffer)
 if(bytes.length<2048)return null
 for(let i=64;i<bytes.length-12;i++){
  if(bytes[i]===0x66&&bytes[i+1]===0x74&&bytes[i+2]===0x79&&bytes[i+3]===0x70){
   const found=walkMp4From(bytes,i-4)
   if(found)return found
  }
 }
 return null
}
function frameFromVideoBlob(blob,maxSize=1240){
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(blob),v=document.createElement('video')
  v.muted=true;v.playsInline=true;v.preload='auto'
  let done=false
  const finish=(err,out)=>{
   if(done)return;done=true;clearTimeout(timer)
   v.removeAttribute('src');v.load();URL.revokeObjectURL(url)
   if(err)reject(err);else resolve(out)
  }
  const timer=setTimeout(()=>finish(Error('video frame timeout')),6000)
  const capture=()=>{
   if(!v.videoWidth||!v.videoHeight)return finish(Error('empty video frame'))
   const c=document.createElement('canvas')
   const m=Math.min(1,maxSize/Math.max(v.videoWidth,v.videoHeight))
   c.width=Math.max(1,Math.round(v.videoWidth*m))
   c.height=Math.max(1,Math.round(v.videoHeight*m))
   const g=c.getContext('2d')
   g.fillStyle='#ffefcf';g.fillRect(0,0,c.width,c.height)
   g.drawImage(v,0,0,c.width,c.height)
   finish(null,c.toDataURL('image/jpeg',.91))
  }
  v.onloadeddata=()=>{
   const target=Number.isFinite(v.duration)&&v.duration>.4?Math.min(v.duration*.5,1.2):0
   if(target>.05){
    v.onseeked=capture
    try{v.currentTime=target}catch{capture()}
   }else capture()
  }
  v.onerror=()=>finish(Error('video decode error'))
  v.src=url
 })
}
function probeVideoBlob(blob){
 return new Promise(resolve=>{
  const url=URL.createObjectURL(blob),v=document.createElement('video')
  v.muted=true;v.playsInline=true;v.preload='metadata'
  let done=false
  const finish=res=>{
   if(done)return;done=true;clearTimeout(timer)
   v.removeAttribute('src');v.load();URL.revokeObjectURL(url);resolve(res)
  }
  const timer=setTimeout(()=>finish({ok:false,duration:0,width:0,height:0}),4500)
  v.onloadedmetadata=()=>finish({ok:v.videoWidth>0||v.duration>0,duration:Number.isFinite(v.duration)?v.duration:0,width:v.videoWidth||0,height:v.videoHeight||0})
  v.onerror=()=>finish({ok:false,duration:0,width:0,height:0})
  v.src=url
 })
}
function dataUrlToBlob(dataUrl){
 const idx=dataUrl.indexOf(',')
 if(idx<0)return null
 const head=dataUrl.slice(5,idx),mime=head.split(';')[0]||'video/mp4'
 const bytes=asBytes(dataUrl.slice(idx+1))
 return new Blob([bytes],{type:mime})
}
function extractPhotoDate(file,buffer){
 try{
  const bytes=buffer instanceof Uint8Array?buffer:new Uint8Array(buffer)
  // 1. Scan EXIF ASCII date ("YYYY:MM:DD HH:MM:SS") inside the first 128 KB.
  const limit=Math.min(bytes.length,131072)
  let head=''
  for(let i=0;i<limit;i+=16384)head+=String.fromCharCode(...bytes.subarray(i,Math.min(limit,i+16384)))
  const m=head.match(/(20\d{2}):(0[1-9]|1[0-2]):(0[1-9]|[12]\d|3[01])\s+([01]\d|2[0-3]):([0-5]\d)/)
  if(m)return `${m[1]}.${m[2]}.${m[3]} ${m[4]}:${m[5]}`
 }catch{}
 // 2. Fallback to filename patterns like IMG_20260319_114438.jpg.
 const fn=file?.name||''
 const fm=fn.match(/(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?:[_-]?([01]\d|2[0-3])([0-5]\d))?/)
 if(fm)return fm[4]?`${fm[1]}.${fm[2]}.${fm[3]} ${fm[4]}:${fm[5]}`:`${fm[1]}.${fm[2]}.${fm[3]}`
 return ''
}
function isVideoFile(file){
 return /^video\/(mp4|quicktime|webm|x-m4v)$/i.test(file?.type||'')||/\.(mp4|mov|webm|m4v)$/i.test(file?.name||'')
}
function isImageFile(file){
 return !isVideoFile(file)&&(!!file?.type?.startsWith('image/')||/\.(jpe?g|png|webp|heic|heif|gif|bmp|avif)$/i.test(file?.name||''))
}
function mediaStem(name){
 return String(name||'').replace(/\.[^.]+$/,'').trim().toLowerCase()
}
function groupMediaFiles(files,singleSlot=false){
 const entries=[],byStem=new Map()
 for(const f of files){
  const video=isVideoFile(f),image=isImageFile(f)
  if(!video&&!image)continue
  const stem=mediaStem(f.name)
  const hit=stem?byStem.get(stem):null
  if(video&&hit&&!hit.video){hit.video=f;continue}
  if(image&&hit&&!hit.image){hit.image=f;continue}
  const entry={image:image?f:null,video:video?f:null}
  entries.push(entry)
  if(stem&&!hit)byStem.set(stem,entry)
 }
 if(singleSlot&&entries.length===2&&((entries[0].image&&!entries[0].video&&!entries[1].image&&entries[1].video)||(!entries[0].image&&entries[0].video&&entries[1].image&&!entries[1].video))){
  return [{image:entries[0].image||entries[1].image,video:entries[0].video||entries[1].video}]
 }
 return entries
}
function extractVideoDate(file,buffer){
 try{
  const bytes=buffer instanceof Uint8Array?buffer:new Uint8Array(buffer)
  const scanSlice=(start,end)=>{
   let s=''
   for(let i=start;i<end;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,Math.min(end,i+16384)))
   const m=s.match(/(20\d{2})[-:](0[1-9]|1[0-2])[-:](0[1-9]|[12]\d|3[01])[T\s]([01]\d|2[0-3]):([0-5]\d)/)
   return m?`${m[1]}.${m[2]}.${m[3]} ${m[4]}:${m[5]}`:''
  }
  const headHit=scanSlice(0,Math.min(bytes.length,65536))
  if(headHit)return headHit
  if(bytes.length>65536){
   const tailHit=scanSlice(Math.max(0,bytes.length-131072),bytes.length)
   if(tailHit)return tailHit
  }
 }catch{}
 return extractPhotoDate(file,new Uint8Array(0))
}
async function prepareVideoFile(file){
 if(!isVideoFile(file))throw Object.assign(Error('请选择 MP4、MOV 或 WebM 视频文件。'),{userMessage:'请选择 MP4、MOV 或 WebM 视频文件。'})
 if(file.size>26*1048576)throw Object.assign(Error('单个实况视频请控制在 25 MB 以内，以免导出文件过大。'),{userMessage:'单个实况视频请控制在 25 MB 以内，以免导出文件过大。'})
 const bytes=new Uint8Array(await file.arrayBuffer())
 const date=extractVideoDate(file,bytes)
 const lower=(file.name||'').toLowerCase()
 let mime=/^video\/(mp4|quicktime|webm|x-m4v)$/i.test(file.type||'')?file.type.toLowerCase():(lower.endsWith('.mov')?'video/quicktime':lower.endsWith('.webm')?'video/webm':lower.endsWith('.m4v')?'video/x-m4v':'video/mp4')
 let info=await probeVideoBlob(new Blob([bytes],{type:mime}))
 if(!info.ok&&mime==='video/quicktime'){
  const alt=await probeVideoBlob(new Blob([bytes],{type:'video/mp4'}))
  if(alt.ok){mime='video/mp4';info=alt}
 }
 return {
  video:'data:'+mime+';base64,'+base64(bytes),
  size:bytes.byteLength,
  duration:info.duration,
  width:info.width,
  height:info.height,
  playable:info.ok,
  date,
  mime
 }
}
async function extractLivePhoto(file){
 const buf=await file.arrayBuffer()
 const date=extractPhotoDate(file,buf)
 const parsed=parseMotionPhoto(buf)
 if(!parsed)return {video:'',size:0,duration:0,width:0,height:0,playable:false,date}
 const blob=new Blob([parsed.bytes],{type:parsed.mime})
 const info=await probeVideoBlob(blob)
 const dataUrl='data:'+parsed.mime+';base64,'+base64(parsed.bytes)
 return {video:dataUrl,size:parsed.bytes.byteLength,duration:info.duration,width:info.width,height:info.height,playable:info.ok,date}
}
function formatBytes(n){
 if(n>=1048576)return (n/1048576).toFixed(1)+' MB'
 return Math.max(1,Math.round(n/1024))+' KB'
}
function dataUrlByteSize(url){
 if(!url)return 0
 const idx=url.indexOf(',')
 if(idx<0)return 0
 const len=url.length-idx-1
 const pad=url.endsWith('==')?2:url.endsWith('=')?1:0
 return Math.max(0,Math.floor(len*3/4)-pad)
}

function createLiveController(tree){
 const video=document.createElement('video')
 video.playsInline=true
 video.setAttribute('playsinline','')
 video.setAttribute('webkit-playsinline','')
 video.preload='auto'
 video.className='live-video-sink'
 video.setAttribute('aria-hidden','true')
 video.tabIndex=-1
 $('world').append(video)

 const blobCache=new Map()
 const FADE_IN=.16,FADE_OUT=.46
 let mode='idle',index=-1,token=0,startedAt=0,settleAt=0,settleDur=FADE_OUT,currentUrl='',preparedIndex=-1,menuOpen=false,mutedFallback=false,audioWired=false,liveAudioCtx=null

 function ensureAudioBoost(){
  if(audioWired)return
  const ac=ctx||liveAudioCtx
  if(!ac||ac.state!=='running')return
  try{
   const src=ac.createMediaElementSource(video)
   const gain=ac.createGain();gain.gain.value=2.05
   const comp=ac.createDynamicsCompressor()
   comp.threshold.value=-10;comp.knee.value=12;comp.ratio.value=6;comp.attack.value=.005;comp.release.value=.15
   src.connect(gain);gain.connect(comp);comp.connect(ac.destination)
   liveAudioCtx=ac;audioWired=true
  }catch{}
 }
 function wakeAudio(){
  if(ctx&&ctx.state==='suspended')ctx.resume().then(ensureAudioBoost).catch(()=>{})
  else if(liveAudioCtx&&liveAudioCtx.state==='suspended')liveAudioCtx.resume().catch(()=>{})
  else ensureAudioBoost()
 }

 function blobFor(dataUrl){
  if(!dataUrl)return ''
  let u=blobCache.get(dataUrl)
  if(!u){
   const b=dataUrlToBlob(dataUrl)
   if(!b)return ''
   u=URL.createObjectURL(b)
   blobCache.set(dataUrl,u)
  }
  return u
 }
 function hasVideo(i=album){return !!(C.photos[i]?.video)}
 function isEnabled(i=album){return !!(C.photos[i]?.video&&C.photos[i]?.live!==false)}
 function isPlaying(i=album){return index===i&&(mode==='playing'||mode==='settling')}
 function isMenuOpen(){return menuOpen}
 function closeMenu(){if(!menuOpen)return;menuOpen=false;syncBadge()}
 function toggleMenu(){if(!hasVideo(album))return;menuOpen=!menuOpen;syncBadge()}

 function syncBadge(){
  const pill=$('livePill')
  if(!pill){if(cam==='photo')syncHUD();return}
  const active=isPlaying(album),on=isEnabled(album)
  pill.classList.toggle('playing',active)
  pill.classList.toggle('off',!on)
  const label=pill.querySelector('.live-label')
  if(label)label.textContent=!on?'实况关':(active&&mutedFallback)?'实况·静音':'实况'
  const icoWrap=pill.querySelector('.live-ico-wrap')
  if(icoWrap)icoWrap.innerHTML=liveIconSvg(on)
  const pop=$('liveMenu')
  if(pop)pop.hidden=!menuOpen
 }

 function restoreIndex(i){
  if(i>=0&&tree.photos[i]?.card?.restoreStill)tree.photos[i].card.restoreStill()
 }
 function stop({keepMenu=false}={}){
  token++
  const prev=index
  mode='idle';index=-1;preparedIndex=-1;mutedFallback=false
  if(!keepMenu)menuOpen=false
  try{video.pause()}catch{}
  restoreIndex(prev)
  syncBadge()
 }

 function prepare(i){
  stop()
  if(!isEnabled(i))return
  const dataUrl=C.photos[i].video,src=blobFor(dataUrl)
  if(!src)return
  preparedIndex=i
  wakeAudio()
  video.muted=false;video.volume=1
  if(currentUrl!==src){
   currentUrl=src
   video.src=src
   video.load()
  }else{
   try{video.currentTime=0}catch{}
  }
 }

 function startPlayback(i,myToken){
  if(myToken!==token||cam!=='photo'||album!==i)return
  mode='playing';index=i;startedAt=time();settleAt=0;mutedFallback=false
  wakeAudio()
  video.muted=false;video.volume=1
  try{video.currentTime=0}catch{}
  syncBadge()
  const p=video.play()
  if(p&&p.catch){
   p.catch(err=>{
    if(myToken!==token||cam!=='photo'||album!==i)return
    if(err?.name==='AbortError')return
    // Fallback to muted only if the browser strictly forbids unmuted playback.
    if(err?.name==='NotAllowedError'){
     mutedFallback=true;video.muted=true;syncBadge()
     video.play().catch(()=>{if(myToken===token)stop()})
    }
   })
  }
 }

 function play(i=album,{force=false}={}){
  if(cam!=='photo'||i!==album||!hasVideo(i))return
  if(!force&&!isEnabled(i))return
  const dataUrl=C.photos[i].video,src=blobFor(dataUrl)
  if(!src)return
  stop({keepMenu:false})
  const myToken=++token
  if(currentUrl!==src){
   currentUrl=src
   video.src=src
   video.load()
  }
  if(video.readyState>=2){
   startPlayback(i,myToken)
   return
  }
  mode='priming';index=i;syncBadge()
  const onReady=()=>{
   video.removeEventListener('loadeddata',onReady)
   video.removeEventListener('canplay',onReady)
   video.removeEventListener('error',onErr)
   startPlayback(i,myToken)
  }
  const onErr=()=>{
   video.removeEventListener('loadeddata',onReady)
   video.removeEventListener('canplay',onReady)
   video.removeEventListener('error',onErr)
   if(myToken===token)stop()
  }
  video.addEventListener('loadeddata',onReady,{once:true})
  video.addEventListener('canplay',onReady,{once:true})
  video.addEventListener('error',onErr,{once:true})
 }

 function onArrive(i=album){
  if(cam!=='photo'||album!==i||!isEnabled(i))return
  play(i)
 }

 function setMode(i,enabled){
  if(!hasVideo(i))return
  C.photos[i].live=!!enabled
  menuOpen=false
  if(editing)studio.save()
  if(enabled){
   syncHUD()
   play(i,{force:true})
  }else{
   stop()
   syncHUD()
  }
 }

 function badgeHTML(){
  if(cam!=='photo'||!hasVideo(album))return ''
  const on=isEnabled(album),active=isPlaying(album)
  return `<div class="live-wrap"><button type="button" id="livePill" data-go="liveMenu" class="float live-pill${active?' playing':''}${on?'':' off'}" aria-label="实况照片选项" aria-expanded="${menuOpen}"><span class="live-ico-wrap">${liveIconSvg(on)}</span><span class="live-label">${on?'实况':'实况关'}</span><span class="live-caret" aria-hidden="true">▾</span></button><div id="liveMenu" class="live-pop" ${menuOpen?'':'hidden'}><button type="button" data-go="liveOn" class="${on?'on':''}">${liveIconSvg(true)}<span>实况</span></button><button type="button" data-go="liveOff" class="${on?'':'on'}">${liveIconSvg(false)}<span>关闭</span></button><i></i><button type="button" data-go="liveReplay">${icon('repeat')}<span>重播实况</span></button></div></div>`
 }

 function tick(now){
  if(mode==='idle'||index<0)return
  if(cam!=='photo'||album!==index){stop();return}
  const item=tree.photos[index]
  if(!item?.card?.paintLive){stop();return}
  if(mode==='playing'){
   if(video.readyState>=2&&video.videoWidth>0&&!video.seeking){
    const elapsedPlay=now-startedAt
    const fadeIn=1-smooth(clamp(elapsedPlay/FADE_IN))
    const dur=Number.isFinite(video.duration)&&video.duration>0?video.duration:0
    const rem=dur>0?Math.max(0,dur-video.currentTime):99
    if(elapsedPlay>.2&&(video.ended||(dur>.6&&rem<=FADE_OUT))){
     mode='settling';settleAt=now
     settleDur=video.ended?FADE_OUT:clamp(rem,.28,FADE_OUT)
     item.card.paintLive(video,0)
     return
    }
    item.card.paintLive(video,fadeIn)
   }
  }else if(mode==='settling'){
   const u=smooth(clamp((now-settleAt)/settleDur))
   item.card.paintLive(video,u)
   if(u>=1){
    try{video.pause()}catch{}
    item.card.restoreStill()
    mode='idle';index=-1
    syncBadge()
   }
  }
 }

 function clearCache(dataUrl){
  if(!dataUrl)return
  const u=blobCache.get(dataUrl)
  if(u){URL.revokeObjectURL(u);blobCache.delete(dataUrl)}
 }

 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode!=='idle')stop()})

 return {hasVideo,isEnabled,isPlaying,isMenuOpen,closeMenu,toggleMenu,prepare,onArrive,play,stop,setMode,badgeHTML,tick,clearCache,syncBadge}
}
