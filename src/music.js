
let ctx,bgm,amb,fxGain,noise,voiceEl,playing=false,muted=false,note=0,nextNote=0,duck=1
let trackIdx=-1,trackMenuOpen=false,introCrossfaded=false,introAudioPlaying=false
const audioBlobCache=new Map()
// One media clock for both the audible track and its captions. Only change
// its source when the outgoing fade has reached zero.
const musicDeck=new Audio()
let musicTrack=null,pendingTrack=null,playToken=0,fadeGain,deckLevel,fadeTimer,fadeLevel=0
musicDeck.preload='auto'
musicDeck.onended=()=>{if(musicDeck.ended&&playing&&!scrubbing&&!pendingTrack&&hasPlaylist())nextTrack()}
musicDeck.ontimeupdate=()=>{
 if(!playing||musicDeck.paused||scrubbing||pendingTrack||!hasPlaylist())return
 const left=(musicDeck.duration-musicDeck.currentTime)/musicDeck.playbackRate
 if(left>0&&left<=1)nextTrack(left)
}
musicDeck.onseeked=()=>syncLyrics()
musicDeck.ondurationchange=()=>syncProgress()
const hasPlaylist=()=>Array.isArray(C.tracks)&&C.tracks.length>0
const targetMusicVol=()=>clamp((C.volume??42)/100*duck*(jingle ? .17 : 1),0,1)

function audioBlobFor(dataUrl){
 if(!dataUrl)return ''
 let u=audioBlobCache.get(dataUrl)
 if(!u){
  const idx=dataUrl.indexOf(',')
  if(idx<0)return dataUrl
  const mime=dataUrl.slice(5,idx).split(';')[0]||'audio/mpeg'
  const encoded=dataUrl.slice(idx+1)
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(encoded):asBytes(encoded)
  u=URL.createObjectURL(new Blob([bytes],{type:mime}))
  audioBlobCache.set(dataUrl,u)
 }
 return u
}
function clearAudioCache(dataUrl){
 if(!dataUrl)return
 const u=audioBlobCache.get(dataUrl)
 if(u){URL.revokeObjectURL(u);audioBlobCache.delete(dataUrl)}
}
function validTrackIdx(i,fallback=0){
 if(!hasPlaylist())return -1
 const n=C.tracks.length
 return Number.isInteger(i)&&i>=0&&i<n?i:clamp(fallback,0,n-1)
}
function currentTrackName(){
 if(musicTrack)return musicTrack.name
 if(hasPlaylist()){
  const i=trackIdx>=0&&trackIdx<C.tracks.length?trackIdx:validTrackIdx(C.roomTrack,0)
  return C.tracks[i]?.name||'冬夜八音盒'
 }
 return C.song||'冬夜八音盒'
}

// The timeline previews a tentative timestamp during a drag. The decoder only
// seeks once, on release, so playback doesn't stutter between preview positions.
let scrubbing=null,immersiveLyrics=true,lyricSpace=0
function layoutLyrics(){
 // A portrait tablet has less room to the left of the tree than a widescreen.
 const side=innerWidth>=600&&(innerHeight>=500||innerWidth>=960)
 const left=clamp(innerWidth*.022,17,54)
 const width=clamp(innerWidth*.32-innerHeight*.25,clamp(innerWidth*.2,136,174),360)
 lyricSpace=side?left+width+10:0
 $('app').classList.toggle('side-lyrics',side)
 $('app').style.setProperty('--lyric-left',left+'px')
 $('app').style.setProperty('--lyric-width',width+'px')
}
const trackTime=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const trackTitle=name=>name.split(' - ').pop().replace(/\s+\((?:From |feat_ ).*$/i,'')
function syncProgress(){
 const slider=$('musicSeek')
 if(!slider)return
 const duration=Number.isFinite(musicDeck.duration)?musicDeck.duration:0
 const seconds=clamp(scrubbing?.seconds??musicDeck.currentTime,0,duration)
 const blocked=!duration||!!(pendingTrack&&!pendingTrack.automatic)
 if(slider.disabled!==blocked)slider.disabled=blocked
 if(!scrubbing&&+slider.max===duration&&Math.floor(+slider.value*10)===Math.floor(seconds*10))return
 if(+slider.max!==duration)slider.max=duration
 if(!scrubbing)slider.value=seconds
 const current=trackTime(seconds),total=duration?trackTime(duration):'--:--'
 slider.style.setProperty('--played',(duration?100*seconds/duration:0)+'%')
 if($('elapsedTime').textContent!==current||$('totalTime').textContent!==total){
  $('elapsedTime').textContent=current
  $('totalTime').textContent=total
  slider.setAttribute('aria-valuetext',current+' / '+total)
 }
}
function syncPlayer(room,main){
 $('app').classList.toggle('floating-lyrics',room&&immersiveLyrics)
 $('app').classList.toggle('full-lyrics',main)
 if(!room){scrubbing=null;return}
 // Load just the selected song's metadata in the unopened editor. A first
 // seek is allowed before the user presses Play, without starting the music.
 if(editing&&!musicTrack&&hasPlaylist()){
  const src=audioBlobFor(C.tracks[validTrackIdx(C.roomTrack,0)].data)
  if(musicDeck.dataset.src!==src){
   musicDeck.preload='metadata'
   musicDeck.src=src;musicDeck.dataset.src=src
  }
 }
 syncProgress()
}
function toggleLyricsMode(){
 immersiveLyrics=!immersiveLyrics
 $('app').classList.toggle('floating-lyrics',immersiveLyrics)
 const button=$('lyricsMode')
 button.setAttribute('aria-pressed',String(immersiveLyrics))
 button.title=immersiveLyrics?'切换到底部单句':'切换到沉浸歌词'
 toast(immersiveLyrics?'沉浸歌词':'底部单句',1300)
}
function previewSeek(slider){
 if(slider.disabled||!Number.isFinite(musicDeck.duration))return
 closeTrackMenu()
 if(pendingTrack?.automatic){
  ++playToken;pendingTrack=null;fadeMusic(1,.15)
 }
 if(!musicTrack&&hasPlaylist()){
  trackIdx=validTrackIdx(C.roomTrack,0);musicTrack=C.tracks[trackIdx];muted=true
 }
 scrubbing={seconds:+slider.value}
 syncLyrics()
}
function finishSeek(cancel=false){
 if(!scrubbing)return
 const {seconds}=scrubbing
 scrubbing=null
 if(!cancel&&Number.isFinite(musicDeck.duration)){
  musicDeck.currentTime=clamp(seconds,0,Math.max(0,musicDeck.duration-.01))
 }
 if(playing&&musicDeck.paused){
  if(musicDeck.ended)nextTrack()
  else musicDeck.play().catch(()=>{pauseMusic();syncHUD()})
 }
 syncLyrics()
}
document.addEventListener('input',e=>{if(e.target.id==='musicSeek')previewSeek(e.target)})
document.addEventListener('change',e=>{if(e.target.id==='musicSeek')finishSeek()})
// Native range controls may omit change when dragged back to the initial value.
document.addEventListener('pointerup',()=>{if(scrubbing)finishSeek()})
document.addEventListener('pointercancel',e=>{if(e.target.id==='musicSeek')finishSeek(true)})
document.addEventListener('focusout',e=>{if(e.target.id==='musicSeek')finishSeek()})
document.addEventListener('keydown',e=>{
 const slider=e.target
 if(slider.id!=='musicSeek'||!/^Arrow(Left|Right|Up|Down)$/.test(e.key))return
 e.preventDefault()
 slider.value=+slider.value+(/Left|Down/.test(e.key)?-5:5)
 previewSeek(slider);finishSeek()
})

let lyricTrack=null,lyricIndex=-1
function syncLyrics(){
 syncProgress()
 const cues=musicTrack?.lyrics||[]
 const now=(scrubbing?.seconds??musicDeck.currentTime)*1000
 let lo=0,hi=cues.length
 while(lo<hi){
  const mid=(lo+hi)>>1
  if(cues[mid][0]<=now)lo=mid+1
  else hi=mid
 }
 if(lyricTrack===musicTrack&&lyricIndex===lo-1)return
 const step=musicTrack===lyricTrack?lo-1-lyricIndex:0
 lyricTrack=musicTrack;lyricIndex=lo-1
 const el=$('lyrics'),words=cues[lyricIndex]?.[1]
 const prev=$('lyricPrev'),next=$('lyricNext')
 prev.textContent=words?cues[lyricIndex-1]?.[1]||'':''
 next.textContent=cues[lo]?.[1]||''
 el.hidden=!musicTrack
 el.classList.toggle('song-title',!words)
 el.textContent=words||(musicTrack?trackTitle(musicTrack.name):'')
 for(const line of [prev,el,next])for(const anim of line.getAnimations())anim.cancel()
 if(!musicTrack||scrubbing||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 // The incoming line rises from the quieter preview position; a seek or
 // song change replaces the text directly without scrolling past other cues.
 if(step===1&&words&&next.offsetHeight){
  const distance=line=>(el.offsetHeight+line.offsetHeight)/2+(lyricSpace?14:4)
  const timing={duration:420,easing:'cubic-bezier(.22,.8,.28,1)'}
  prev.animate([{transform:'translateY('+distance(prev)+'px)',opacity:.95},{transform:'none',opacity:.54}],timing)
  el.animate([{transform:'translateY('+distance(next)+'px) scale(.76)',opacity:.65},{transform:'none',opacity:1}],timing)
  next.animate([{transform:'translateY(10px)',opacity:0},{transform:'none',opacity:.68}],timing)
 }else el.animate([{opacity:.65},{opacity:1}],{duration:190,easing:'ease-out'})
}

function soundInit(){
 if(!window.AudioContext)return
 if(!ctx){
  ctx=new AudioContext()
  // Keep volume/voice/jingle adjustments independent of the song transition.
  if(ctx.createMediaElementSource){
   fadeGain=ctx.createGain();fadeGain.gain.value=0
   deckLevel=ctx.createGain()
   // The unopened gift resets sound before the first user gesture. Undo any
   // element-level mute from that reset before routing volume through Web Audio.
   musicDeck.volume=1
   ctx.createMediaElementSource(musicDeck).connect(fadeGain).connect(deckLevel).connect(ctx.destination)
  }
  for(let key of ['music','ambient','fx']){let g=ctx.createGain();g.connect(ctx.destination);if(key==='music')bgm=g;else if(key==='ambient')amb=g;else fxGain=g}
  noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
  let vals=noise.getChannelData(0),last=0
  for(let j=0;j<vals.length;j++){last=last*.966+(rand()-.5)*.11;vals[j]=last+(rand()<.0005?rand()-.5:0)}
  setInterval(schedule,95);volume()
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}

function fadeMusic(target,seconds,done){
 clearTimeout(fadeTimer)
 if(fadeGain){
  // The audio thread runs even when a heavy scene stalls animation frames.
  const gain=fadeGain.gain,start=ctx.currentTime,end=start+seconds,from=gain.value
  gain.cancelScheduledValues(start)
  gain.setValueAtTime(seconds?from:target,start)
  if(seconds)gain.linearRampToValueAtTime(target,end)
  if(done){
   const check=()=>{
    const left=end-ctx.currentTime
    if(left>0)fadeTimer=setTimeout(check,Math.max(10,left*1000))
    else done()
   }
   check()
  }
 }else{
  const start=performance.now(),from=fadeLevel
  const tick=()=>{
   const u=seconds?clamp((performance.now()-start)/(seconds*1000)):1
   fadeLevel=lerp(from,target,u)
   musicDeck.volume=clamp(fadeLevel*targetMusicVol())
   if(u<1)fadeTimer=setTimeout(tick,20)
   else done?.()
  }
  tick()
 }
}

function volume(){
 const tv=targetMusicVol()
 if(ctx){
  const set=(g,v)=>g.gain.setTargetAtTime(v,ctx.currentTime,.12)
  const useBox=playing&&!musicTrack&&!hasPlaylist()&&!C.music
  set(bgm,useBox?tv:0)
  set(amb,0)
  set(fxGain,muted?0:.53)
 }
 if(deckLevel)deckLevel.gain.setTargetAtTime(tv,ctx.currentTime,.07)
 else if(musicTrack)musicDeck.volume=clamp(tv*fadeLevel)
}

function ding(n,t,len,dest,v=.1){
 let env=ctx.createGain(),o=ctx.createOscillator()
 o.frequency.value=440*2**((n-69)/12);o.connect(env);env.connect(dest)
 env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(v,t+.011);env.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.start(t);o.stop(t+len+.02)
}
function chime(ns,space=.125,len=.8){if(!ctx||muted)return;ns.forEach((n,j)=>ding(n,ctx.currentTime+j*space,len,fxGain,.118))}
function boom(){
 if(!ctx||muted)return;let b=ctx.createBufferSource(),g=ctx.createGain();b.buffer=noise;b.playbackRate.value=.51;b.connect(g);g.connect(fxGain);g.gain.setValueAtTime(.34,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.64);b.start();b.stop(ctx.currentTime+.67)
}
// Jingle Bells, chorus in C major. A zero sustains the previous strike.
const jingleLine=[76,76,76,0,76,76,76,0,76,79,72,74,76,0,0,0,77,77,77,77,77,76,76,76]
const jingleCadence=[79,79,77,74,72,0,0,0]
const jingles={
 window:[...jingleLine,...jingleCadence],
 carousel:[...jingleLine,76,74,74,76,74,0,79,0,...jingleLine,...jingleCadence]
}
let jingle=null
function syncJingle(){
 if(!ctx)return
 const mode=phase!=='room'?null:cam==='window'?'window':game.spin?'carousel':null
 if((jingle?.mode??null)===mode)return
 if(jingle){
  const old=jingle.bus
  old.gain.setTargetAtTime(0,ctx.currentTime,.045)
  setTimeout(()=>old.disconnect(),300)
  jingle=null
 }
 if(mode){
  const bus=ctx.createGain();bus.connect(fxGain)
  const flight=mode==='window'
  jingle={mode,bus,beat:flight?.245:.302,next:ctx.currentTime+(flight?.65:.02),step:0}
  scheduleJingle()
 }
 volume()
}
function scheduleJingle(){
 const song=jingle
 if(!song)return
 const score=jingles[song.mode],flight=song.mode==='window'
 // Queue the whole fly-by before opening the window. Compiling the snow and
 // fireworks shaders can briefly stall the main thread on a cold start.
 const horizon=ctx.currentTime+(flight?9:3.6)
 while(song.next<horizon){
  if(flight&&song.step>=score.length)break
  const i=song.step%score.length,t=song.next,n=score[i]
  song.next+=song.beat;song.step++
  if(t<ctx.currentTime-.08)continue
  if(n){
   const hold=score[i+1]===0?1.6:1.02
   ding(n,t,hold,song.bus,flight?.23:.18)
   ding(n+12,t,hold*.55,song.bus,flight?.064:.036)
   ding(n+24,t,.19,song.bus,.012)
  }
  if(i%4===0){
   const root=[48,48,48,48,53,48,55,flight||i>=32?48:55][(i%32)/4]
   ding(root+12,t,1.6,song.bus,.068)
   ding(root+19,t+song.beat*2,1,song.bus,.039)
  }
 }
}
function schedule(){
 if(!ctx||ctx.state!=='running')return
 scheduleJingle()
 const melody=[76,79,84,0,83,79,76,0,74,77,81,84,83,0,79,0,76,79,81,0,84,88,86,84,83,79,74,76,72,0,0,0,72,76,81,0,79,76,72,0,71,74,79,83,86,0,84,83,81,84,88,84,83,79,76,74,76,79,72,0,72,0,0,0]
 if(nextNote<ctx.currentTime)nextNote=ctx.currentTime
 while(nextNote<ctx.currentTime+.19){
  if(playing&&!musicTrack&&!hasPlaylist()&&!C.music){
   let n=melody[note%64];if(n){ding(n,nextNote,2,bgm,.13);ding(n+12,nextNote,1,bgm,.026)}
   if(note%4===0)ding([48,52,50,55,45,53,55,48,41,48,43,50,41,43,48,36][note%64/4],nextNote,2.5,bgm,.14)
  }
  note++;nextNote+=.37
 }
}

function playTrack(idx,{track,restart=true,isIntro=false,outDur=.65,inDur=.95,automatic=false}={}){
 if(!editing&&!C.packMusic)return
 const n=C.tracks?.length||0
 const nextIdx=track?idx:n?((idx%n)+n)%n:-1
 const tr=track||C.tracks?.[nextIdx]
 if(!tr?.data)return
 scrubbing=null
 soundInit()
 const src=audioBlobFor(tr.data),token=++playToken
 const wasPlaying=playing&&!musicDeck.paused
 const same=musicDeck.dataset.src===src
 muted=false;playing=true
 const start=()=>{
  if(token!==playToken)return
  pendingTrack=null
  fadeMusic(0,0)
  if(!same){
   musicDeck.pause()
   musicDeck.src=src;musicDeck.dataset.src=src
  }else if(restart)musicDeck.currentTime=0
  musicDeck.loop=!hasPlaylist()
  musicTrack=tr;trackIdx=nextIdx;C.song=tr.name;introAudioPlaying=isIntro
  syncLyrics();volume()
  musicDeck.play().then(()=>{
   if(token===playToken)fadeMusic(1,inDur)
  }).catch(()=>{
   if(token!==playToken)return
   playing=false;introAudioPlaying=false;volume();syncHUD()
   toast('当前浏览器无法播放这段音频')
  })
  if(phase==='room')syncHUD()
 }
 if(wasPlaying&&(restart||!same)){
  pendingTrack={idx:nextIdx,track:tr,automatic}
  syncProgress()
  fadeMusic(0,outDur,start)
 }else start()
}

function startSound(force=false){
 if(muted&&!force)return
 if(force)muted=false
 soundInit()
 syncJingle()
 if(!editing&&!C.packMusic){volume();return}
 if(playing){
  if(musicTrack&&musicDeck.paused&&!pendingTrack&&!musicDeck.ended)musicDeck.play().catch(()=>{})
  volume();return
 }
 if(musicTrack){
  playTrack(trackIdx,{track:musicTrack,restart:musicDeck.ended,inDur:.18})
 }else if(hasPlaylist()){
  playTrack(validTrackIdx(C.roomTrack,0),{inDur:.35})
 }else if(C.music){
  playTrack(-1,{track:{name:C.song,data:C.music},inDur:.35})
 }else{
  playing=true;volume();if(phase==='room')syncHUD()
 }
}

function startIntroMusic(){
 introCrossfaded=false;introAudioPlaying=false
 if(!editing&&!C.packMusic)return
 if(!hasPlaylist()){startSound(true);return}
 playTrack(validTrackIdx(C.introTrack,0),{isIntro:true,outDur:.3,inDur:.3})
}

function switchToRoomMusic(opts={}){
 if(introCrossfaded)return
 introCrossfaded=true;introAudioPlaying=false
 if(!editing&&!C.packMusic)return
 if(!hasPlaylist()){if(!playing)startSound(true);return}
 const r=validTrackIdx(C.roomTrack,C.tracks.length>1?1:0)
 if(!playing||(pendingTrack?.idx??trackIdx)!==r)playTrack(r,opts)
}

function introAudioTime(){
 if(!introAudioPlaying||introCrossfaded||!playing||musicDeck.paused)return null
 return Number.isFinite(musicDeck.currentTime)?musicDeck.currentTime:null
}

function stepTrack(delta,outDur){
 if(!hasPlaylist()){toast('当前只有内置八音盒，可在曲库中添加歌曲');return}
 introCrossfaded=true;introAudioPlaying=false
 // Repeated clicks count forward from the last request, even during fade-out.
 const base=pendingTrack?.idx??(trackIdx>=0?trackIdx:validTrackIdx(C.roomTrack,0))
 playTrack(base+delta,{outDur,automatic:outDur!==undefined})
}
function nextTrack(outDur){stepTrack(1,outDur)}
function prevTrack(){stepTrack(-1)}
function selectTrack(i){
 closeTrackMenu()
 if(!hasPlaylist())return
 introCrossfaded=true;introAudioPlaying=false
 playTrack(i)
}
function toggleTrackMenu(){
 if(!hasPlaylist()&&!editing)return
 trackMenuOpen=!trackMenuOpen
 syncHUD()
}
function closeTrackMenu(){
 if(!trackMenuOpen)return
 trackMenuOpen=false
 const el=$('trackMenu')
 if(el){
  el.hidden=true
  document.querySelector('.track-btn')?.setAttribute('aria-expanded','false')
 }
}

function pauseMusic(){
 // Cancel delayed switches and pending play promises. Keep the clock and the
 // last rendered cue intact until the listener asks for playback again.
 ++playToken;pendingTrack=null;scrubbing=null;playing=false;introAudioPlaying=false
 musicDeck.pause()
 if(musicTrack)fadeMusic(0,0)
 syncLyrics();volume()
}
function musicToggle(){
 if(playing){
  muted=true;pauseMusic();syncHUD()
 }else{
  if(!editing&&!C.packMusic){toast('这份礼物没有打包背景音乐');return}
  startSound(true)
 }
}
function resetSound(){
 pauseMusic();introCrossfaded=false;trackMenuOpen=false
 musicDeck.removeAttribute('src');musicDeck.dataset.src=''
 trackIdx=-1;musicTrack=null;syncLyrics()
 stopVoice()
}
function stopVoice(){voiceEl?.pause();voiceEl=null;duck=1;volume()}
function speak(){if(!C.voice)return;stopVoice();duck=.18;volume();voiceEl=new Audio(C.voice);voiceEl.onended=stopVoice;voiceEl.play().catch(stopVoice)}

function soundPillHTML(){
 const hasList=hasPlaylist()
 const name=currentTrackName()
 const pop=hasList?`<div id="trackMenu" class="track-pop" ${trackMenuOpen?'':'hidden'}>${C.tracks.map((t,i)=>{
  const active=i===(trackIdx>=0?trackIdx:validTrackIdx(C.roomTrack,0))
  const tags=(i===C.introTrack?'<em>开场</em>':'')+(i===C.roomTrack?'<em>入室</em>':'')
  return `<button type="button" data-go="pickTrack-${i}" class="${active?'on':''}"><b>${i+1}</b><span>${esc(t.name)}</span>${tags}</button>`
 }).join('')}${editing?`<i></i><button type="button" data-go="musicEdit" class="track-add">${icon('music')}<span>添加 / 管理曲库</span></button>`:''}</div>`:''
 const timed=hasList||!!C.music||!!musicTrack
 const controls=hasList?`<button type="button" data-go="trackMenu" class="track-btn" title="${esc(name)}" aria-label="曲目列表，${esc(name)}" aria-expanded="${trackMenuOpen}">${icon('music')}<span class="track">${esc(name)}</span><span class="short-track">${esc(trackTitle(name))}</span><span class="track-caret" aria-hidden="true">▾</span></button>
  <button type="button" data-go="prevTrack" class="track-nav" title="上一首" aria-label="上一首">${icon('prev')}</button>`:`${icon('music')}<span class="track">${esc(name)}</span>`
 const transport=`<button type="button" data-go="audio" aria-label="${playing?'暂停':'播放'}">${icon(playing?'pause':'play')}<span>${playing?'暂停':'播放'}</span></button>`
 const next=hasList?`<button type="button" data-go="nextTrack" class="track-nav" title="下一首" aria-label="下一首">${icon('next')}</button>`:''
 const mode=timed?`<button type="button" data-go="lyricsMode" id="lyricsMode" aria-label="沉浸歌词" aria-pressed="${immersiveLyrics}" title="${immersiveLyrics?'切换到底部单句':'切换到沉浸歌词'}">词</button>`:''
 const timeline=timed?`<div class="timeline">
  <span id="elapsedTime">0:00</span>
  <input id="musicSeek" type="range" min="0" max="0" step="0.01" value="0" aria-label="歌曲播放进度" disabled>
  <span id="totalTime">--:--</span>
 </div>`:''
 return `<div class="soundpill-wrap"><div class="soundpill${timed?' timed':''}">
  <div class="transport">${controls}${transport}${next}${mode}${editing?btn('musicEdit','曲库'):''}</div>
  ${timeline}
 </div>${pop}</div>`
}
