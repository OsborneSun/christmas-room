
studio=(()=>{
 const shell=$('app').outerHTML,initial=JSON.parse($('data').textContent)
 let db,dirty=false,idx=0,photos,recording,backup,rev=0,signDraft,editorLiveUrl='',tracksDraft=[],introTrackDraft=0,roomTrackDraft=1,introCueDraft=18
 let frameRevision=0
 /* BOOK_EDITOR */
 function restoreTrack(t){
  // Older drafts contain just name and data. Match the audio first so renamed songs retain their captions.
  const match=initial.tracks.find(s=>s.data===t.data)||initial.tracks.find(s=>s.name===t.name)
  const saved=Array.isArray(t.lyrics)&&t.lyrics.every(row=>Array.isArray(row)&&Number.isFinite(row[0])&&typeof row[1]==='string')
  return {name:String(t.name||'未命名曲目'),data:t.data,lyrics:match?.lyrics||(saved?t.lyrics:[])}
 }
 function upgradeDraft(config){
 upgradeBook(config)
 if(!config.date)config.date=initial.date
 // Retain legacy box keys in local drafts for backwards compatibility.
 if(config.box)config.box={image:config.box.image??'',title:config.box.title??'',body:config.box.body??'',pass:config.box.pass??initial.box.pass,hint:config.box.hint??''}
 const sign=config.sign
 if(sign&&sign.recipient===undefined){
  config.sign={on:sign.on,first:sign.first,second:sign.second,recipient:signRecipient(sign),style:sign.style,days:sign.days}
 }
 const frame=config.frame
 if(frame&&typeof frame==='object'){
  if(frame.date===undefined&&typeof frame.sub==='string'){
   frame.date=frame.sub.replace(/^\s*A DECEMBER TO REMEMBER(?=\s|·|$)(?:\s*·\s*)?/i,'').trim()
  }
  delete frame.sub;delete frame.fit
 }
 if(config.ornament==='mix'||config.mochi===true)config.ornament='mochi'
 else if(!ornamentOrder.includes(config.ornament))config.ornament='bauble'
 delete config.ornamentMix
 if(Array.isArray(config.photos)){
  config.photos=config.photos.slice(0,initial.photos.length).map(p=>({image:p?.image||'',text:p?.text||'',date:typeof p?.date==='string'?p.date:'',video:typeof p?.video==='string'?p.video:'',live:p?.live!==false}))
  while(config.photos.length<initial.photos.length)config.photos.push({...initial.photos[config.photos.length]})
 }
 if(!Array.isArray(config.tracks)){
  config.tracks=structuredClone(initial.tracks||[])
  if(config.music){config.tracks.unshift({name:config.song||'自定义音乐',data:config.music});config.music=''}
 }else{
  config.tracks=config.tracks.filter(t=>t&&typeof t.data==='string'&&t.data).map(restoreTrack)
 }
 const tn=config.tracks.length
 config.introTrack=Number.isInteger(config.introTrack)&&config.introTrack>=0&&config.introTrack<tn?config.introTrack:(initial.introTrack<tn?initial.introTrack:0)
 config.roomTrack=Number.isInteger(config.roomTrack)&&config.roomTrack>=0&&config.roomTrack<tn?config.roomTrack:(initial.roomTrack<tn?initial.roomTrack:Math.min(1,Math.max(0,tn-1)))
 config.introCue=typeof config.introCue==='number'&&Number.isFinite(config.introCue)&&config.introCue>0?config.introCue:(initial.introCue||18)
 delete config.mochi
 delete config.room;delete config.wood;delete config.fireText
 }
 async function init(){
 try{
 db=await new Promise((ok,no)=>{let r=indexedDB.open('HollyRoom.release.1',1);r.onupgradeneeded=()=>r.result.createObjectStore('gifts');r.onsuccess=()=>ok(r.result);r.onerror=no})
 let draft=await new Promise((ok,no)=>{let r=db.transaction('gifts').objectStore('gifts').get('current');r.onsuccess=()=>ok(r.result);r.onerror=no})
 if(draft&&draft.version===1){C=draft.config;upgradeDraft(C)}
 }catch{toast('当前浏览器无法保存草稿，请下载备份。',4000)}
 }
 function save(){
 if(!editing||!db)return
 try{
 let tx=db.transaction('gifts','readwrite')
 tx.objectStore('gifts').put({version:1,config:C},'current');tx.onabort=()=>toast('没有足够的本地空间，请下载草稿。')
 }catch{toast('本地保存未完成，请下载草稿。')}
 }
 const get=k=>$(k).value.trim(),yes=k=>$(k).checked
 const field=(k,label,value,t='text',max=120)=>`<label>${label}<input id="${k}" type="${t}" value="${esc(value)}" maxlength="${max}" autocomplete="off"></label>`
 const area=(k,l,v,n=4)=>`<label>${l}<textarea rows="${n}" id="${k}">${esc(v)}</textarea></label>`
 const check=(k,l,v)=>`<label class="check"><input type="checkbox" id="${k}" ${v?'checked':''}>${l}</label>`
 const pair=(a,b)=>'<div class="pair">'+a+b+'</div>'
 const pick=(k,l,arr,v)=>`<label>${l}<select id="${k}">${arr.map(([n,t])=>`<option value="${n}" ${n===v?'selected':''}>${t}</option>`).join('')}</select></label>`
 const sample=s=>s?`<img class="sample" src="${esc(s)}" alt="已选照片">`:''
 function top(){
 return `<div class="clock" id="clock"></div><div class="settings"><div class="glass quality"><small>画质</small>${['流畅','高清','超清'].map((s,i)=>btn('quality-'+i,s,'',C.quality===i?'on':'')).join('')}</div><div class="glass wallcolor"><small>墙色</small>${[['green','冬青绿','#254631'],['clay','玫瑰陶土','#af5845'],['oat','燕麦奶油','#ebcca0']].map(([k,t,col])=>`<button data-go="wall-${k}" title="${t}" aria-label="${t}" style="--color:${col}" class="swatch ${C.wall===k?'on':''}"></button>`).join('')}</div></div>`
 }
 function dock(){
 if(fold)return btn('fold','','up','float','展开工具栏')
 let menuBtn=(a,t,i)=>btn('menu-'+a,t,i,menu===a?'on':'')
 let sel=(a,t,i,v)=>btn(a,t,i,v?'on':'')
 let pop={
 feel:()=>sel('tree',C.lights?'星光璀璨':'点亮圣诞树','tree',C.lights)+btn('color',C.color?'缤纷彩灯':'暖金星芒','star')+`<label>${icon('fire')}<input type="range" min="0" max="100" id="fireSlider" aria-label="炉火" value="${C.fire}"><span id="fireVal">${C.fire}%</span></label>`+btn('magic','星光魔法','star')+sel('aurora','窗外极光','',C.aurora)+btn('colorWall','墙色与画质'),
 edit:()=>btn('frame','壁炉相框','image')+btn('photoEdit','挂树照片','tree')+btn('signEdit','树旁立牌','edit')+btn('introEdit','粒子树文字','star')+btn('boxEdit','冬青信匣','heart')+btn('other','立体书与礼物','book')+btn('letterEdit','写信与打包','letter'),
 sound:()=>`<label>音乐<input id="volume" type="range" aria-label="音乐音量" value="${C.volume}"></label>`+btn('musicEdit','曲库与添加歌曲','music')+btn('defaultMusic','内置八音盒')+btn('letterEdit','拆信录音','letter'),
 view:()=>btn('preview','预览对方视角','eye')+btn('table','去小桌','book')+sel('hint',hints?'隐藏提示':'互动位置','aim',hints)+btn('full','全屏','full')+btn('manage','草稿管理','save')
 }
 return (pop[menu]?'<div class="pop">'+pop[menu]()+'</div>':'')+`<div class="bar mainbar">${menuBtn('feel','氛围','star')}${menuBtn('edit','定制','edit')}${menuBtn('sound','声音','sound')}${menuBtn('view','展示','eye')}<i></i>${btn('letterEdit','送礼','gift','red')}${btn('fold','','down','fold','收起工具栏')}</div>`
 }
 function closeup(){return '<div class="bar">'+(cam==='frame'?btn('uploadFrame','上传照片','image')+btn('caption','名称与日期','edit')+btn('defaultFrame','恢复原图'):btn('signEdit','修改立牌','edit'))+btn('back','返回全景','back')+'</div>'}
 function form(id,title,content,iconName='edit'){
 dialog(id,title,content,act('close','取消')+pri('commit','保存生效'),iconName)
 }
 function caption(){
 form('caption','壁炉相框',sample(C.frame.image)+pair(field('caption','名称',C.frame.text,'text',48),field('frameDate','日期',C.frame.date,'text',32)),'image')
 }
 function signEdit(){
 camera('sign');let s=C.sign
 form('sign','树旁的节日立牌',pair(field('first','主标题',s.first,'text',16),field('second','斜体标题',s.second,'text',16))+field('recipient','to 后的称呼（留空跟随收件人）',signRecipient(s),'text',28)+pick('theme','立牌风格',[['black','复古黑板'],['parch','羊皮画框'],['red','圣诞红丝绒']],s.style)+check('days','显示我们在一起的天数',s.days)+check('show','在树旁摆放立牌',s.on))
 }
 function introEdit(){
 form('intro','星光开场',field('headline','主标题',C.headline)+field('greet','称呼行，留空跟随收件人',C.greet)+area('blessing','树旁祝福',C.blessing)+check('enabled','拆信后播放粒子树',C.intro)+check('spell','开场展示信封收拢飞入礼盒',C.spell),'star')
 }
 function photoEdit(){
 idx=cam==='photo'?album:0;photos=C.photos.map(o=>({image:o.image||'',text:o.text||'',date:o.date||'',video:o.video||'',live:o.live!==false}))
 form('photos','挂在树上的照片','<div id="grid" class="photoedit"></div><div class="actions">'+act('replace','替换选中照片','image')+act('batch','从此处批量换图')+act('attachVideo','配实况视频','play')+act('restorePic','恢复样片')+'</div><div id="single"></div>'+check('photoOn','在树上挂照片',C.photoOn),'tree');grid()
 }
 function clearEditorLive(){
  if(editorLiveUrl){URL.revokeObjectURL(editorLiveUrl);editorLiveUrl=''}
 }
 function grid(){
 clearEditorLive()
 html('grid',photos.map((p,j)=>`<button data-go="pick-${j}" class="${idx===j?'pick':''}" aria-label="挂照 ${j+1}"><img src="${esc(p.image)}"><b>${j+1}</b>${p.video?'<em class="live-tag">LIVE</em>':''}</button>`).join(''))
 const cur=photos[idx]
 const preview=cur.video
  ?`<div class="live-preview-box" id="livePreviewBox"><img class="sample" src="${esc(cur.image)}" alt="已选实况照片"><span class="live-preview-badge">${liveIconSvg(cur.live!==false)}<span>${cur.live!==false?'实况':'实况已关'}</span></span></div><div class="live-meta"><span>实况视频 · ${formatBytes(dataUrlByteSize(cur.video))}</span><div class="actions">${act('previewLive','试播实况','play')}${act('removeVideo','移除实况')}</div></div>${check('liveOn','点击展开时自动播放实况',cur.live!==false)}`
  :`${sample(cur.image)}<small>支持安卓（华为 / OPPO / 小米 / vivo 等）实况原图自动提取；Apple 实况照片可同时选中同名照片与 .mov，或先在相册「存储为视频」后直接上传，也可点「配实况视频」绑定短视频。</small>`
 html('single',pair(field('legend','第 '+(idx+1)+' 张名称',cur.text,'text',48),field('photoDate','时间',cur.date,'text',32))+preview)
 $('legend').oninput=()=>photos[idx].text=$('legend').value
 $('photoDate').oninput=()=>photos[idx].date=$('photoDate').value
 if($('liveOn'))$('liveOn').onchange=()=>{photos[idx].live=$('liveOn').checked;grid()}
 }
 function boxEdit(){
 dismiss(true);game.unlock=null;game.unseal=0;camera('box')
 dialog('secret','设置冬青信匣密码',pair(field('pass','设置新密码','','password',100),field('confirm','确认新密码','','password',100))+'<small>留空沿用当前密码。初始密码为 1225。盒内信封可展开示例贺卡。</small>'+field('hint','给对方的密码提示',C.box.hint),act('close','取消')+pri('commit','保存并上锁'),'heart','side')
 }
 function letterEdit(){
 recording=C.voice
 dialog('send','写一封信，送给心里的人',pair(field('to','收件人称呼',C.to,'text',28),field('from','你的署名',C.from,'text',40))+field('heading','信件标题',C.heading)+area('body','入场信正文',C.letter,5)+field('title','导出的网页标题',C.title)+check('enabled','拆信后播放粒子开场',C.intro)+`<details><summary>专属惊喜</summary>${check('spell','开场展示信封收拢飞入礼盒',C.spell)}${field('anniversary','在一起的纪念日（当天算第 1 天）',C.date,'date')}<div class="actions">${act('uploadVoice','上传拆信录音','music')}${act('removeVoice','移除录音')}</div><div id="record"></div></details>`+check('pack','礼物中包含背景音乐',C.packMusic)+check('alsoMobile','导出完整版时同时导出手机轻量版',false)+`<small>手机版会压缩挂照和实况视频，仅带开场曲和入室曲，默认流畅。请下载 HTML 后用浏览器打开，冬青信匣密码另行告知。</small>`,act('commit','保存')+act('exportMobile','手机轻量版','gift')+pri('preview','预览','eye','green')+pri('export','导出完整版','gift'),'letter')
 showVoice()
 }
 function showVoice(){html('record',recording?'<audio controls style="width:100%;margin-top:12px" src="'+esc(recording)+'"></audio>':'')}
 function musicEdit(){
  tracksDraft=(C.tracks||[]).map(t=>({...t}))
  introTrackDraft=validTrackIdx(C.introTrack,0)
  roomTrackDraft=validTrackIdx(C.roomTrack,tracksDraft.length>1?1:0)
  introCueDraft=Number.isFinite(C.introCue)&&C.introCue>0?C.introCue:18
  form('music','背景音乐与曲库','<div class="actions" style="margin-top:0;justify-content:flex-start">'+act('addTracks','添加歌曲（可多选）','music')+act('restoreTracks','恢复内置曲库（'+initial.tracks.length+' 首）')+'</div><div id="trackList"></div><div id="trackOpts"></div><small>推门后开始播放。到设定时间，开场曲淡出后入室曲渐入。歌词随歌曲打包，完整版包含全部曲库，手机轻量版仅保留开场曲和入室曲。</small>','music')
  renderTracks()
 }
 function renderTracks(){
  const n=tracksDraft.length
  if(n){
   introTrackDraft=clamp(introTrackDraft,0,n-1)
   roomTrackDraft=clamp(roomTrackDraft,0,n-1)
  }else{introTrackDraft=0;roomTrackDraft=0}
  html('trackList',n?`<div class="track-list">${tracksDraft.map((t,i)=>`<div class="track-row"><b>${i+1}</b><input data-track-name="${i}" value="${esc(t.name)}" maxlength="80" aria-label="曲目 ${i+1} 名称"><span class="tmeta">${formatBytes(dataUrlByteSize(t.data))}</span><button type="button" class="tbtn" data-go="tryTrack-${i}">试听</button><button type="button" class="tbtn del" data-go="delTrack-${i}">删除</button></div>`).join('')}</div>`:'<div class="track-empty">当前曲库为空，将使用内置「冬夜八音盒」。点击上方「添加歌曲」即可导入 MP3 等音频文件。</div>')
  const opts=tracksDraft.map((t,i)=>[String(i),`${i+1}. ${esc(t.name)}`])
  html('trackOpts',n?pair(pick('introTrackSel','开场曲（推门点云时播放）',opts,String(introTrackDraft)),pick('roomTrackSel','入室曲（渐变切入）',opts,String(roomTrackDraft)))+`<label>开场渐变切入秒数（默认 18 秒）<input id="introCueInput" type="number" min="1" max="120" step="0.5" value="${introCueDraft}"></label>`:'')
  $('trackList').querySelectorAll('[data-track-name]').forEach(inp=>{
   inp.oninput=()=>{
    const i=+inp.dataset.trackName
    tracksDraft[i].name=inp.value
    const s1=$('introTrackSel')?.options[i],s2=$('roomTrackSel')?.options[i]
    if(s1)s1.text=`${i+1}. ${inp.value}`
    if(s2)s2.text=`${i+1}. ${inp.value}`
   }
  })
  if($('introTrackSel'))$('introTrackSel').onchange=()=>introTrackDraft=+$('introTrackSel').value
  if($('roomTrackSel'))$('roomTrackSel').onchange=()=>roomTrackDraft=+$('roomTrackSel').value
  if($('introCueInput'))$('introCueInput').oninput=()=>{const v=parseFloat($('introCueInput').value);if(Number.isFinite(v)&&v>0)introCueDraft=v}
 }
 function commit(){
 switch(modal){
 case 'caption':Object.assign(C.frame,{text:get('caption'),date:get('frameDate')});break
 case 'photos':{
 clearEditorLive()
 const nextUrls=new Set(photos.map(p=>p.video).filter(Boolean))
 for(const old of C.photos)if(old.video&&!nextUrls.has(old.video))world?.live?.clearCache(old.video)
 world?.live?.stop()
 C.photos=photos;C.photoOn=yes('photoOn');if(!C.photoOn&&cam==='photo')camera('room');break}
 case 'sign':C.sign={first:get('first'),second:get('second'),recipient:get('recipient'),style:get('theme'),days:yes('days'),on:yes('show')};if(!C.sign.on)camera('room');break
 case 'intro':Object.assign(C,{headline:get('headline'),greet:get('greet'),blessing:get('blessing'),spell:yes('spell'),intro:yes('enabled')});break
 case 'secret':{
 let p=$('pass').value;if(p!==$('confirm').value){$('error').textContent='两次输入的密码不一致。';return false}
 if(p&&p.length<4){$('error').textContent='请至少输入四个字符。';return false}
 C.box={...C.box,pass:p||C.box.pass,hint:get('hint')}
 if(p&&p!=='1225'&&C.box.hint===initial.box.hint)C.box.hint=''
 break}
 case 'other':if(!applyBook())return false;break
 case 'send':if(!get('to')){$('error').textContent='请填入收件人称呼。';return false}
 Object.assign(C,{to:get('to'),from:get('from'),heading:get('heading'),letter:get('body'),title:get('title')||get('heading'),date:get('anniversary')||initial.date,intro:yes('enabled'),spell:yes('spell'),packMusic:yes('pack'),voice:recording});break
 case 'music':{
  const keep=new Set(tracksDraft.map(t=>t.data))
  for(const old of (C.tracks||[]))if(old.data&&!keep.has(old.data))clearAudioCache(old.data)
  C.tracks=tracksDraft.map(t=>({...t,name:(t.name||'').trim()||'未命名曲目'}))
  C.music=''
  C.introTrack=validTrackIdx(introTrackDraft,0)
  C.roomTrack=validTrackIdx(roomTrackDraft,C.tracks.length>1?1:0)
  C.introCue=Number.isFinite(introCueDraft)&&introCueDraft>0?introCueDraft:18
  C.song=C.tracks.length?C.tracks[C.roomTrack].name:'冬夜八音盒'
  const keepIdx=C.tracks.findIndex(t=>t.data===musicTrack?.data)
  if(keepIdx>=0&&!pendingTrack){
   trackIdx=keepIdx;musicTrack=C.tracks[keepIdx];musicDeck.loop=false;syncLyrics()
  }else if(playing&&C.tracks.length){
   const requested=C.tracks.findIndex(t=>t.data===pendingTrack?.track.data)
   playTrack(requested>=0?requested:C.roomTrack)
  }else{
   const resume=playing
   resetSound()
   if(resume)startSound(true)
  }
  break
 }
 case 'quality':C.wall=get('wall');C.quality=+get('level');break
 }
 let secret=modal==='secret',wasPhotos=modal==='photos';dismiss(true);menu='';refresh();save();if(secret)boxView();if(wasPhotos&&cam==='photo'&&C.photoOn&&world?.live?.isEnabled(album))world.live.play(album);return true
 }
 function download(file,bytes,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type}));a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 /* MOBILE_EXPORT */
 let packing=false
 function giftHTML(config){
 const head=document.head.cloneNode(true);head.querySelector('title').textContent=config.title
 const runtime=$('runtime').outerHTML
 return '<!doctype html><html lang="zh-CN">'+head.outerHTML+'<body>'+shell+'<script type="application/json" id="data">'+JSON.stringify(config).replaceAll('<','\\u003c')+'<\/script>'+$('three').outerHTML+runtime+$('launch').outerHTML+'</body></html>'
 }
 async function pack(mode){
 if(!crypto.subtle){toast('请用本机浏览器或安全连接打开制作页后再打包');return}
 if(packing){toast('正在导出，请等待本次打包完成。');return}
 packing=true
 let audio,fullSaved=false
 try{
  const copy=structuredClone(C),{pass,hint}=copy.box
  const needsAudio=mode!=='full'&&copy.photoOn&&copy.photos.some(item=>item.video)
  const audioReady=needsAudio?(audio=new AudioContext()).resume().catch(()=>{}):null
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
  const key=await boxKey(pass,salt)
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify({ok:true})))
  copy.box={hint,iv:base64(iv),salt:base64(salt),cipher:base64(new Uint8Array(cipher))}
  if(!copy.packMusic){copy.tracks=[];copy.music='';copy.song='静音'}
  if(!copy.photoOn)copy.photos=[]
  if(mode!=='mobile'){
   download('圣诞礼物.html',giftHTML(copy),'text/html;charset=utf-8')
   fullSaved=true
  }
  if(mode!=='full'){
   toast('正在制作手机轻量版…',120000)
   await audioReady
   await prepareMobileGift(copy,audio)
   const out=new Blob([giftHTML(copy)],{type:'text/html;charset=utf-8'})
   download('圣诞礼物_手机轻量版.html',out,out.type)
   const size=(out.size/1000000).toFixed(1)+' MB'
   toast(`手机轻量版已打包（${size}）。${out.size>30000000?'超过 30 MB，可精简曲目或视频后重试。':''}`,6500)
  }else toast('礼物已打包，请保存后用浏览器打开。',4500)
 }catch(error){
  console.error(error)
  toast(`${fullSaved?'完整版已打包。':''}${mode==='full'?'打包未完成':'手机版打包未完成'}。${error.message}`,7500)
 }finally{
  packing=false
  if(audio)audio.close().catch(()=>{})
 }
 }
 function chooser(accept,callback,multiple=false){
 let node=document.createElement('input');node.type='file';node.accept=accept;node.multiple=multiple;let m=modal
 node.onchange=async()=>{if(!node.files.length||m!==modal)return
 try{await callback([...node.files])}catch(err){console.error(err);toast(err?.userMessage||'读取失败，请检查文件格式和大小。',4200)}}
 node.click()
 }
 const readFile=file=>new Promise((resolve,reject)=>{let reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)})
 async function photo(file,size=1640,alpha=false){
 let img=new Image();img.src=await readFile(file);await img.decode()
 let c=document.createElement('canvas'),m=Math.min(1,size/Math.max(img.naturalWidth,img.naturalHeight));c.width=Math.max(1,Math.round(img.naturalWidth*m));c.height=Math.max(1,Math.round(img.naturalHeight*m))
 let g=c.getContext('2d');if(!alpha){g.fillStyle='#ffefcf';g.fillRect(0,0,c.width,c.height)}g.drawImage(img,0,0,c.width,c.height)
 if(alpha&&file.type!=='image/jpeg')return c.toDataURL('image/webp',.95)
 return c.toDataURL('image/jpeg',.91)
 }
 function preview(){
 if(modal==='send'&&!commit())return
 backup={config:structuredClone(C),game:{...game},sound:playing,muted}
 Object.assign(game,{reading:true,spin:false,open:false,bellPlayed:false,bellReturn:'room',gifts:new Set(),eaten:new Set(),milk:3,unseal:0,unlock:null})
 resetSound();editing=false;refresh();envelope()
 }
 function exit(){
 if(!backup)return
 doorToken++;dismiss(true);resetSound();C=backup.config;Object.assign(game,backup.game)
 editing=true;phase='room';finishIntro();camera('room');refresh();muted=backup.muted;if(backup.sound)startSound(true);backup=null
 }
 function manage(){dialog('manage','本地草稿','<p>保存生效后会在当前浏览器自动保留。草稿包含原文、照片和密码，请只留给自己。导出礼物请用「送礼」。</p>',act('reset','恢复默认')+act('import','导入草稿')+pri('backup','下载草稿','save'),'save')}
 function importDraft(obj){
 if(obj.version!==1)throw Error()
 function verify(value,pattern,key=''){
 if(key==='tracks'){
  if(!Array.isArray(value))throw Error()
  for(const t of value){
   if(!t||typeof t!=='object'||typeof t.name!=='string'||typeof t.data!=='string')throw Error()
   if(!/^data:audio\/[a-zA-Z0-9.+-]+;base64,[a-zA-Z0-9+/=]+$/.test(t.data))throw Error()
  }
  return
 }
 if(typeof value!==typeof pattern)throw Error()
 if(typeof pattern==='object'){if(!value||Array.isArray(pattern)!==Array.isArray(value))throw Error()
 if(Object.keys(pattern).length!==Object.keys(value).length)throw Error()
 for(let name in pattern)verify(value[name],pattern[name],name)}
 if(['image','room','wood'].includes(key)&&value&&!/^data:image\/(?:jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(value))throw Error()
 if(['voice','music'].includes(key)&&value&&!/^data:audio\/[a-zA-Z0-9.+-]+;base64,[a-zA-Z0-9+/=]+$/.test(value))throw Error()
 if(key==='video'&&value&&!/^data:video\/(?:mp4|webm|quicktime|x-m4v);base64,[a-zA-Z0-9+/=]+$/.test(value))throw Error()
 }
 upgradeDraft(obj.config);verify(obj.config,initial)
 if(bookParts.some(([k])=>!['cover','contain'].includes(obj.config.popup[k].fit)))throw Error()
 if(![0,1,2].includes(obj.config.quality)||!['red','parch','black'].includes(obj.config.sign.style))throw Error()
 C=obj.config;resetSound();game.unlock=null;game.gifts.clear();game.eaten.clear();game.milk=3;game.open=false;game.spin=false;game.bellPlayed=false;game.bellReturn="room";menu='';dismiss(true);camera('room');refresh();save()
 }
 function click(a,e){
 let [name,k]=a.split('-')
 if(name==='paperTab'){bookTab(k);return true}
 if(name==='paperPic'||name==='paperReset'){changeBookImage(k,name==='paperReset');return true}
 if(name==='menu'){menu=menu===k?'':k;syncHUD();return true}
 if(name==='pick'){idx=+k;grid();return true}
 if(name==='tryTrack'){
  const tr=tracksDraft[+k]
  if(tr?.data)playTrack(C.tracks.findIndex(t=>t.data===tr.data),{track:tr})
  return true
 }
 if(name==='delTrack'){
  const i=+k
  tracksDraft.splice(i,1)
  if(introTrackDraft>i)introTrackDraft--
  if(roomTrackDraft>i)roomTrackDraft--
  renderTracks();return true
 }
 if(name==='quality'||name==='wall'){C[name]=name==='quality'?+k:k;decorate();syncHUD();save();return true}
 switch(a){
 case 'fold':fold=!fold;menu='';syncHUD();break
 case 'color':C.color=!C.color;syncHUD();save();break
 case 'magic':magic=time();chime([72,76,79,83,88]);break
 case 'aurora':C.aurora=!C.aurora;syncHUD();save();break
 case 'colorWall':form('quality','墙色与画质',pick('wall','墙色',[['green','冬青绿'],['clay','玫瑰陶土'],['oat','燕麦奶油']],C.wall)+pick('level','画质',[['0','流畅'],['1','高清'],['2','超清']],String(C.quality)));break
 case 'caption':caption();break
 case 'uploadFrame':chooser('image/*',async([f])=>{
 const frame=C.frame,revision=++frameRevision
 const image=await photo(f)
 if(!editing||C.frame!==frame||revision!==frameRevision)return
 frame.image=image;decorate();save()
 });break
 case 'defaultFrame':frameRevision++;C.frame.image=initial.frame.image;decorate();save();break
 case 'signEdit':signEdit();break
 case 'introEdit':introEdit();break
 case 'boxEdit':boxEdit();break

 case 'photoEdit':photoEdit();break
 case 'replace':case 'batch':chooser('image/*,.heic,.heif,video/quicktime,video/mp4,video/webm,.mov,.mp4,.webm,.m4v',async files=>{
  const isBatch=a==='batch'
  const entries=groupMediaFiles(files,!isBatch)
  if(!entries.length)throw Object.assign(Error('请选择图片或实况视频文件。'),{userMessage:'请选择图片或实况视频文件。'})
  let j=idx,liveCount=0,liveBytes=0,pairedCount=0
  for(const entry of entries.slice(0,isBatch?photos.length-j:1)){
   let imgUrl='',videoUrl='',date=''
   if(entry.video){
    const vidInfo=await prepareVideoFile(entry.video)
    videoUrl=vidInfo.video
    date=vidInfo.date
    if(entry.image){
     const imgDate=extractPhotoDate(entry.image,await entry.image.arrayBuffer())
     if(imgDate)date=imgDate
     try{imgUrl=await photo(entry.image,1240)}
     catch(err){
      try{imgUrl=await frameFromVideoBlob(dataUrlToBlob(videoUrl),1240)}
      catch{
       if(/\.(heic|heif)$/i.test(entry.image.name))throw Object.assign(Error('当前浏览器无法解码 HEIC/HEVC，请改用 Safari 或转为 JPG / H.264 视频。'),{userMessage:'当前浏览器无法解码 HEIC/HEVC，请改用 Safari 或转为 JPG / H.264 视频。'})
       throw err
      }
     }
     pairedCount++
    }else{
     try{imgUrl=await frameFromVideoBlob(dataUrlToBlob(videoUrl),1240)}
     catch{throw Object.assign(Error('当前浏览器无法解码该视频编码（如 iPhone HEVC），建议用 Safari 或在相册以「最兼容」格式导出后再试。'),{userMessage:'当前浏览器无法解码该视频编码（如 iPhone HEVC），建议用 Safari 或在相册以「最兼容」格式导出后再试。'})}
    }
    liveCount++;liveBytes+=vidInfo.size
   }else if(entry.image){
    const liveInfo=await extractLivePhoto(entry.image).catch(()=>null)
    try{imgUrl=await photo(entry.image,1240)}
    catch(err){
     if(liveInfo?.video){
      const blob=dataUrlToBlob(liveInfo.video)
      imgUrl=await frameFromVideoBlob(blob,1240)
     }else if(/\.(heic|heif)$/i.test(entry.image.name)){
      throw Object.assign(Error('当前浏览器不支持直接解码 HEIC 图片，请在相册转为 JPG 或同时选中同名 MOV 文件。'),{userMessage:'当前浏览器不支持直接解码 HEIC 图片，请在相册转为 JPG 或同时选中同名 MOV 文件。'})
     }else throw err
    }
    if(liveInfo?.date)date=liveInfo.date
    if(liveInfo?.video){videoUrl=liveInfo.video;liveCount++;liveBytes+=liveInfo.size}
   }
   photos[j].image=imgUrl
   if(date)photos[j].date=date
   photos[j].video=videoUrl
   photos[j].live=true
   j++
  }
  grid()
  if(liveCount){
   const label=pairedCount?`已自动配对 ${pairedCount} 组实况照片`:(liveCount===1?'已自动识别实况照片':`已自动识别 ${liveCount} 张实况照片`)
   toast(`${label}（${liveCount===1?'视频 ':'共 '}${formatBytes(liveBytes)}）`,3600)
  }
 },true);break
 case 'attachVideo':chooser('video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v',async([f])=>{
  const vidInfo=await prepareVideoFile(f)
  photos[idx].video=vidInfo.video;photos[idx].live=true
  if(!photos[idx].date&&vidInfo.date)photos[idx].date=vidInfo.date
  grid()
  toast(`已绑定实况视频（${formatBytes(vidInfo.size)}）`,3200)
 });break
 case 'removeVideo':photos[idx].video='';photos[idx].live=true;grid();break
 case 'previewLive':{
  const box=$('livePreviewBox'),cur=photos[idx]
  if(!box||!cur?.video)break
  if(box.querySelector('video')){grid();break}
  const blob=dataUrlToBlob(cur.video)
  if(!blob)break
  clearEditorLive();editorLiveUrl=URL.createObjectURL(blob)
  box.innerHTML=`<video class="live-editor-video" playsinline autoplay controls src="${editorLiveUrl}"></video>`
  const v=box.querySelector('video')
  v.onended=()=>{if(box.isConnected)grid()}
  v.onerror=()=>{toast('当前浏览器无法解码该视频编码，但文件已保留。',3600);if(box.isConnected)grid()}
  break
 }
 case 'restorePic':photos[idx]={...initial.photos[idx]};grid();break
 case 'letterEdit':letterEdit();break
 case 'other':openStoryEditor();break
 case 'paperTry':
 if(commit()){
 const unfold=()=>{if(!game.open)feature('book')}
 if(cam==='spread')unfold()
 else if(cam==='table')camera('spread',unfold)
 else camera('table',()=>camera('spread',unfold))
 }
 break
 case 'musicEdit':case 'change':musicEdit();break
 case 'addTracks':chooser('audio/*,.mp3,.ogg,.m4a,.wav,.aac,.flac',async files=>{
  let added=0
  for(const f of files){
   if(!f.type.startsWith('audio/')&&!/\.(mp3|ogg|m4a|wav|aac|flac)$/i.test(f.name))continue
   const url=await readFile(f)
   const normalized=url.startsWith('data:audio/')?url:url.replace(/^data:[^;]*;/,'data:audio/mpeg;')
   tracksDraft.push(restoreTrack({name:f.name.replace(/\.[^.]+$/,''),data:normalized}))
   added++
  }
  if(!added)throw Error()
  renderTracks()
  toast(`已添加 ${added} 首歌曲（点击「保存生效」后保留）`,3000)
 },true);break
 case 'restoreTracks':tracksDraft=structuredClone(initial.tracks||[]);introTrackDraft=initial.introTrack||0;roomTrackDraft=initial.roomTrack??1;introCueDraft=initial.introCue||18;renderTracks();toast('已恢复默认内置曲库');break
 case 'uploadVoice':chooser('audio/*',async([f])=>{
  if(!f.type.startsWith('audio/'))throw Error()
  recording=await readFile(f);showVoice()
 });break
 case 'removeVoice':recording='';showVoice();break
 case 'defaultMusic':resetSound();C.tracks=[];C.music='';C.song='冬夜八音盒';save();startSound(true);syncHUD();break
 case 'commit':if(commit())toast('已更新');break
 case 'preview':preview();break
 case 'exit':exit();break
 case 'export':case 'exportMobile':{
  if(packing){toast('正在导出，请等待本次打包完成。');break}
  const mode=a==='exportMobile'?'mobile':$('alsoMobile')?.checked?'both':'full'
  if(commit())pack(mode)
  break
 }
 case 'manage':manage();break
 case 'backup':download('圣诞客厅草稿.json',JSON.stringify({version:1,config:C}),'application/json');break
 case 'import':chooser('.json',async([f])=>importDraft(JSON.parse(await f.text())));break
 case 'reset':dialog('reset','恢复默认内容','<p>当前的图文、密码和布置将被默认内容替换。请先下载草稿备份。</p>',act('manage','取消')+pri('confirmReset','确认恢复'));break
 case 'confirmReset':importDraft({version:1,config:structuredClone(initial)});break
 default:return false
 }
 return true
 }
 $('dock').addEventListener('input',e=>{let key=e.target.id;if(key==='fireSlider'){key='fire';$('fireVal').textContent=e.target.value+'%'}C[key]=+e.target.value;volume()})
 $('dock').addEventListener('change',save)
 return {init,save,click,top,closeup,dock,exit}
})()

