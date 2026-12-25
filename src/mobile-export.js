function selectMobileTracks(config){
 const tracks=config.tracks||[]
 if(!config.packMusic||!tracks.length)return
 const intro=tracks[config.introTrack]?config.introTrack:0
 const room=tracks[config.roomTrack]?config.roomTrack:Math.min(1,tracks.length-1)
 config.tracks=intro===room?[tracks[intro]]:[tracks[intro],tracks[room]]
 config.introTrack=0
 config.roomTrack=intro===room?0:1
 config.song=tracks[room].name
 config.music=''
}

async function mobileStill(url){
 const img=new Image();img.src=url;await img.decode()
 const ratio=Math.min(1,960/Math.max(img.naturalWidth,img.naturalHeight))
 const canvas=document.createElement('canvas')
 canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio))
 canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio))
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 const webp=canvas.toDataURL('image/webp',.83)
 return webp.startsWith('data:image/webp;')&&webp.length<url.length?webp:url
}

function loadMobileVideo(video,url){
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>finish(Error('读取视频超时')),12000)
  function finish(error){
   clearTimeout(timeout);video.onloadeddata=video.onerror=null
   if(error)reject(error);else resolve()
  }
  video.onloadeddata=()=>finish()
  video.onerror=()=>finish(Error('浏览器无法解码这段视频'))
  video.src=url
 })
}

function recordMobileVideo(video,recorder,paint){
 return new Promise((resolve,reject)=>{
  const chunks=[]
  const timer=setInterval(paint,1000/24)
  const timeout=setTimeout(()=>finish(Error('视频转码超时')),Math.ceil(video.duration*1000)+15000)
  function finish(error){
   clearInterval(timer);clearTimeout(timeout)
   video.onended=video.onerror=recorder.onstop=recorder.onerror=recorder.ondataavailable=null
   video.pause()
   if(error){if(recorder.state!=='inactive')recorder.stop();reject(error)}
   else resolve(new Blob(chunks,{type:recorder.mimeType.split(';')[0]}))
  }
  recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data)}
  recorder.onstop=()=>finish(chunks.length?null:Error('浏览器没有生成视频'))
  recorder.onerror=()=>finish(Error('浏览器视频编码失败'))
  video.onerror=()=>finish(Error('播放原视频时出错'))
  video.onended=()=>recorder.stop()
  try{
   recorder.start()
   paint()
   video.play().catch(finish)
  }catch(error){finish(error)}
 })
}

async function verifyMobileVideo(blob){
 const url=URL.createObjectURL(blob)
 const sample=document.createElement('video')
 try{
  await loadMobileVideo(sample,url)
  if(!sample.videoWidth||!sample.videoHeight)throw Error('编码结果没有视频画面')
  return await readFile(blob)
 }finally{
  sample.removeAttribute('src');sample.load();URL.revokeObjectURL(url)
 }
}

async function transcodeMobileVideo(input,audio){
 if(!window.MediaRecorder)throw Error('请用新版 Chrome 或 Edge 导出含实况照片的手机版')
 if(audio.state!=='running')throw Error('浏览器未启动音频编码，请再次点击导出')
 const sourceUrl=URL.createObjectURL(dataUrlToBlob(input))
 const video=document.createElement('video')
 video.playsInline=true;video.preload='auto'
 let source,stream
 try{
  await loadMobileVideo(video,sourceUrl)
  if(!video.videoWidth||!video.videoHeight||!Number.isFinite(video.duration)||video.duration<=0)throw Error('视频时长或尺寸无效')
  const canvas=document.createElement('canvas')
  const ratio=Math.min(1,800/Math.max(video.videoWidth,video.videoHeight))
  canvas.width=Math.max(2,Math.round(video.videoWidth*ratio/2)*2)
  canvas.height=Math.max(2,Math.round(video.videoHeight*ratio/2)*2)
  // Capture completed canvas frames explicitly so Chrome records a video track.
  const context=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  stream=canvas.captureStream(0)
  const videoTrack=stream.getVideoTracks()[0]
  const paint=()=>{
   context.drawImage(video,0,0,canvas.width,canvas.height)
   videoTrack.requestFrame()
  }
  const inputTracks=video.captureStream?.().getTracks()
  const hasAudio=inputTracks?.some(track=>track.kind==='audio')??true
  inputTracks?.forEach(track=>track.stop())
  if(hasAudio){
   const destination=audio.createMediaStreamDestination()
   source=audio.createMediaElementSource(video)
   source.connect(destination)
   for(const track of destination.stream.getAudioTracks())stream.addTrack(track)
  }
  const formats=[
   hasAudio?'video/mp4;codecs=avc1,mp4a.40.2':'video/mp4;codecs=avc1',
   hasAudio?'video/webm;codecs=vp8,opus':'video/webm;codecs=vp8'
  ]
  let failure
  for(const mimeType of formats){
   if(!MediaRecorder.isTypeSupported(mimeType))continue
   if(video.currentTime>0){
    const rewind=new Promise(resolve=>video.addEventListener('seeked',resolve,{once:true}))
    video.currentTime=0
    await rewind
   }
   try{
    const recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:600000,audioBitsPerSecond:96000})
    const result=await recordMobileVideo(video,recorder,paint)
    return await verifyMobileVideo(result)
   }catch(error){failure=error}
  }
  throw failure||Error('浏览器不支持 MP4 或 WebM 视频编码')
 }finally{
  video.pause();source?.disconnect();stream?.getTracks().forEach(track=>track.stop())
  video.removeAttribute('src');video.load();URL.revokeObjectURL(sourceUrl)
 }
}

async function prepareMobileGift(config,audio){
 config.quality=0
 selectMobileTracks(config)
 const videoCount=config.photos.filter(item=>item.video).length
 let done=0
 for(const item of config.photos){
  if(item.image)item.image=await mobileStill(item.image)
  if(!item.video)continue
  toast(`正在压缩实况视频 ${done+1} / ${videoCount}，请保持此页在前台。`,120000)
  try{item.video=await transcodeMobileVideo(item.video,audio)}
  catch(error){throw Error(`第 ${done+1} 段实况视频转码失败。${error.message}`)}
  done++
 }
}
