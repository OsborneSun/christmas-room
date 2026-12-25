const fs=require('fs'),path=require('path')
process.chdir(__dirname)
const read=n=>fs.readFileSync(n,'utf8'), src=n=>read('src/'+n)
const media=n=>'data:image/jpeg;base64,'+fs.readFileSync('assets/'+n+'.jpg').toString('base64')
let data=JSON.parse(read('src/defaults.json'))
const extraMedia=[11,12,3]
for(let i=0;i<data.photos.length;i++)data.photos[i]={image:media(i<10?i+1:extraMedia[(i-10)%extraMedia.length]),text:data.photos[i],date:'',video:'',live:true}
data.frame.image=media(11)
const bgmDir=fs.existsSync('bgm')&&fs.readdirSync('bgm').some(f=>/\.(mp3|ogg|m4a|wav|aac|flac)$/i.test(f))?'bgm':(fs.existsSync('assets/demo-bgm')?'assets/demo-bgm':'')
if(bgmDir){
 const audioMime=f=>({'.mp3':'audio/mpeg','.ogg':'audio/ogg','.m4a':'audio/mp4','.wav':'audio/wav','.aac':'audio/aac','.flac':'audio/flac'})[path.extname(f).toLowerCase()]||'audio/mpeg'
 const bgmFiles=fs.readdirSync(bgmDir).filter(f=>/\.(mp3|ogg|m4a|wav|aac|flac)$/i.test(f)).sort((a,b)=>a.localeCompare(b,'zh-CN'))
 const {readLyrics}=require('./tools/lrc.cjs')
 data.tracks=bgmFiles.map(f=>{
  const name=path.parse(f).name
  const lyrics=readLyrics(path.join(bgmDir,name+'.lrc'))
  return {name,lyrics,data:'data:'+audioMime(f)+';base64,'+fs.readFileSync(path.join(bgmDir,f)).toString('base64')}
 })
 console.log('BGM ('+bgmDir+'):',data.tracks.length,'tracks,',data.tracks.filter(t=>t.lyrics.length).length,'with timed vocals')
 data.introTrack=0
 data.roomTrack=data.tracks.length>1?1:0
 data.introCue=18
 if(data.tracks.length)data.song=data.tracks[data.roomTrack]?.name||data.tracks[0].name
}
let kit=fs.existsSync('models/room-kit.json')?require('zlib').gzipSync(fs.readFileSync('models/room-kit.json'),{level:8}).toString('base64'):''
const mochi=['front','turn'].map(name=>'data:image/webp;base64,'+fs.readFileSync('assets/mochi/'+name+'.webp').toString('base64'))
const {kitten}=JSON.parse(read('models/plush.json')) // Original velvet cushion, without the plush cat.
const editor=src('editor.js').replace('/* BOOK_EDITOR */',()=>src('book-editor.js'))
 .replace('/* MOBILE_EXPORT */',()=>src('mobile-export.js'))
let pieces={CSS:src('style.css'),DATA:JSON.stringify(data).replaceAll('<','\\u003c'),THREE:read('assets/three-r128.min.js')+'\n/*\n'+read('assets/three-LICENSE.txt')+'*/',JS:'"use strict";\nconst packedRoom="'+kit+'";const plushGeometry='+JSON.stringify({kitten})+';\n'+['core','assets','orange-cat','plush','entrance','intro','music','paper-art','popup','table','soft','room','atmosphere','interior','festival','fire','hearth','outdoors','lens','story','live'].map(s=>src(s+'.js')).join('\n;\n'),STUDIO:'<script id="editor">'+editor+'</script>'}
pieces.JS+='\n/* MochiTree artwork\n'+read('assets/mochi/LICENSE.txt')+'*/\nconst mochiImages='+JSON.stringify(mochi)+';\n'+src('ornaments.js')
if(bgmDir&&fs.existsSync(path.join(bgmDir,'LICENSE.txt')))pieces.JS+='\n/* Demo BGM license\n'+read(path.join(bgmDir,'LICENSE.txt'))+'*/\n'
pieces.JS+='\n'+src('frost-star.js')
pieces.JS+='\nconst sleighGeometry='+read('models/sleigh.json')+';\n'+src('sleigh.js')
pieces.JS+='\nconst villageGeometry='+read('models/village.json')+';\n'
pieces.JS+='\nconst signBowMesh='+read('models/sign-bow.json')+';\n'
// Only digits go through these two families. The small offline fallback also maps fullwidth digits.
const digitFaces=['Bold','BoldItalic'].map((style,i)=>{
 const name='Times New Roman Bold'+(i?' Italic':'')
 const post='TimesNewRomanPS-'+style+'MT'
 const file=fs.readFileSync('assets/digits/'+style+'.woff').toString('base64')
 const rules='font-style:'+(i?'italic':'normal')+';font-weight:100 900;unicode-range:U+0030-0039,U+FF10-FF19;'
 return '@font-face{font-family:TimesDigits;src:local("'+name+'"),local("'+post+'");'+rules+'}\n'+
  '@font-face{font-family:HearthDigits;src:url(data:font/woff;base64,'+file+') format("woff");'+rules+'}'
})
pieces.CSS='/* Offline digit subset.\n'+read('assets/digits/LICENSE.txt')+'*/\n'+digitFaces.join('\n')+'\n'+pieces.CSS
pieces.JS+='\nconst scarfMesh='+read('models/scarf.json')+';\n'+src('scarf.js')+'\n'
pieces.JS+='\nconst tinboxMesh='+read('models/冬青信匣/mesh.json')+';\n'+src('tinbox.js')+'\n'
const letterDir='models/玫瑰信件/'
const prints=Object.fromEntries(['front','back','flap','kraft','envback','rose'].map(k=>[k,'data:image/webp;base64,'+fs.readFileSync(letterDir+'贴图/'+k+'.webp').toString('base64')]))
pieces.JS+='\nconst letterPrints='+JSON.stringify(prints)+',letterMesh='+read(letterDir+'mesh.json')+';\n'+src('stationery.js')+'\n'
let out=src('shell.html').replace(/%%(\w+)%%/g,(_,k)=>pieces[k])
fs.writeFileSync('index.html',out)
console.log('index.html',Buffer.byteLength(out))
