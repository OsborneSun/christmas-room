// Author-only controls. A draft copy keeps cancellation independent of the live gift.
const bookParts=[
 ['cover','封面圆图','方形照片'],
 ['sky','月夜背景','横图约 2∶1'],
 ['village','雪村中景','横图约 4∶1'],
 ['guest','前景主角','竖图约 9∶10'],
 ['forest','两侧松林','横图约 5∶1']
]
let bookEdit=null
function upgradeBook(config){
 if(!config.popup){
 config.popup=structuredClone(initial.popup)
 config.popup.left=config.book
 }
}
function openStoryEditor(){
 const cfg=structuredClone(C.popup)
 const session=bookEdit={cfg,busy:0}
 const cards=bookParts.map(([k,title,size])=>`<div class="paperSlot">
 <canvas id="thumb-${k}" aria-label="${title}预览"></canvas>
 <div><b>${title}</b><small>${size}</small></div>
 <select id="paperFit-${k}" aria-label="${title}显示方式"><option value="contain">完整显示</option><option value="cover">铺满裁切</option></select>
 ${act('paperPic-'+k,'换图')}${act('paperReset-'+k,'还原')}</div>`).join('')
 const tabs=['纸景图片','封面与内页','六份礼物'].map((s,i)=>btn('paperTab-'+i,s)).join('')
 const body=`<nav class="bookTabs">${tabs}</nav>
 <div id="paperPane0"><small>每一层都可单独替换。主角、雪村和松林适合用透明底 PNG，保留镂空轮廓。普通照片可选完整显示。</small>${cards}</div>
 <div id="paperPane1" hidden>${pair(field('paperHeading','封面主标题',cfg.heading),field('bookTitle','封面副标题',C.book))}
 ${field('paperFoot','封面落款或日期',cfg.foot)}
 <div class="paperPages">${area('paperLeft','左页寄语',cfg.left,3)}${area('storyPage','右页寄语',C.page,3)}</div>
 <small>支持手动换行，也可以留空。每页两三行短句最容易读清。</small>
 <div class="paperProof"><canvas id="print-cover"></canvas><canvas id="print-left"></canvas><canvas id="print-right"></canvas></div></div>
 <div id="paperPane2" hidden>${C.rewards.map((s,i)=>field('gift'+i,'礼物 '+(i+1),s)).join('')}</div>`
 dialog('other','立体书与圣诞礼物',body,act('close','取消')+act('commit','保存生效')+pri('paperTry','保存并看书','book'),'book','paperEditor')
 session.draw=async k=>{
 const entry=cfg[k],src=entry.image
 const select=$('paperFit-'+k)
 select.value=entry.fit;select.disabled=!src
 select.onchange=()=>{entry.fit=select.value;session.draw(k)}
 let img=null
 if(src){
 img=new Image();img.src=src
 try{await img.decode()}catch{return}
 if(bookEdit!==session||modal!=='other'||cfg[k].image!==src)return
 }
 const canvas=$('thumb-'+k),base=world.toys.storybook.stock[k].map.image
 canvas.width=base.width/3;canvas.height=base.height/3
 paintStory(canvas.getContext('2d'),k,img,{...C,popup:cfg})
 if(k==='cover'){session.cover=img;session.text()}
 }
 session.text=()=>{
 const model={book:get('bookTitle'),page:get('storyPage'),popup:{...cfg,heading:get('paperHeading'),foot:get('paperFoot'),left:get('paperLeft')}}
 for(const key of ['cover','left','right']){
 const canvas=$('print-'+key)
 canvas.width=360;canvas.height=440
 paintStory(canvas.getContext('2d'),key,key==='cover'?session.cover:null,model)
 }
 }
 $('paperPane1').addEventListener('input',session.text)
 session.text();for(const [k] of bookParts)session.draw(k)
 bookTab('0')
}
function bookTab(idx){
 document.querySelectorAll('.bookTabs button').forEach((b,i)=>{
 const active=String(i)===idx
 b.setAttribute('aria-pressed',active)
 $('paperPane'+i).hidden=!active
 })
}
function changeBookImage(key,reset){
 const draft=bookEdit
 if(reset){draft.cfg[key]=structuredClone(initial.popup[key]);draft.draw(key);return}
 chooser('image/*',async([file])=>{
 draft.busy++
 try{
 const result=await photo(file,key==='guest'||key==='cover'?1050:1580,true)
 if(bookEdit!==draft||modal!=='other')return
 draft.cfg[key].image=result
 await draft.draw(key)
 }finally{draft.busy--}
 })
}
function applyBook(){
 if(bookEdit.busy){$('error').textContent='图片正在读取，请稍候再保存。';return false}
 const cfg=bookEdit.cfg
 cfg.heading=get('paperHeading');cfg.foot=get('paperFoot');cfg.left=get('paperLeft')
 C.book=get('bookTitle');C.page=get('storyPage');C.popup=cfg
 C.rewards=C.rewards.map((_,j)=>get('gift'+j))
 bookEdit=null
 return true
}
