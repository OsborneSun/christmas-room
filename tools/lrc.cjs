const fs=require('node:fs')

// Store milliseconds and plain text only. Some local LRC files mix GBK with
// numeric character references for Hangul that GBK cannot represent.
function readLyrics(file){
 if(!fs.existsSync(file))return []
 const bytes=fs.readFileSync(file)
 let text
 try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
 catch{text=new TextDecoder('gb18030',{fatal:true}).decode(bytes)}
 text=text.replace(/&#(x[\da-f]+|\d+);/gi,(_,code)=>String.fromCodePoint(parseInt(code.replace(/^x/i,''),/^x/i.test(code)?16:10)))
 const offset=Number(text.match(/\[offset:\s*([+-]?\d+)\]/i)?.[1]||0)
 const rows=[]
 for(const line of text.split(/\r?\n/)){
  const times=[]
  const words=line.replace(/\[(\d+):(\d{2})(?:[.:](\d{1,3}))?\]/g,(_,m,s,ms='')=>{
   times.push(Math.max(0,(60*m+Number(s))*1000+Number(ms.padEnd(3,'0'))-offset))
   return ''
  }).trim()
  if(!times.length)continue
  const title=times[0]<2000&&words.includes(' - ')
  const credit=/^(?:[\u4e00-\u9fff]+[a-z ]*|OP|(?:lyrics|composed|produced|arranged|written) by)\s*[:：]/i.test(words)
  const label=title||credit||words.includes('没有填词的纯音乐')
  for(const t of times)rows.push([t,label?'':words])
 }
 const cues=[]
 for(const row of rows.sort((a,b)=>a[0]-b[0])){
  // Empty cues return to the song title during credits or instrumental parts.
  if(!row[1]&&!cues.at(-1)?.[1])continue
  cues.push(row)
 }
 return cues
}
module.exports={readLyrics}
