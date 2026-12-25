// Offline round trip for editable cutouts, old drafts and continuous paper hinges.
const { launchBrowser } = require('./browser.cjs')
const {pathToFileURL}=require('url'),path=require('path'),fs=require('fs'),assert=require('assert')
;(async()=>{
 const b=await launchBrowser()
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true,acceptDownloads:true})
 p.setDefaultTimeout(15000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))})
 const go=async f=>p.goto(pathToFileURL(path.resolve(f)).href)
 const act=a=>p.locator('[data-go="'+a+'"]').first().click({force:a==='seal'})
 const idle=()=>p.waitForFunction(()=>!world.moving())
 const shot=async name=>{await p.waitForTimeout(520);await p.screenshot({path:'work/story-'+name+'.png'})}
 const choose=async(id,file)=>{
 const [picker]=await Promise.all([p.waitForEvent('filechooser'),act(id)])
 await picker.setFiles(file)
 const key=id.split('-')[1]
 await p.waitForFunction(k=>!document.getElementById('paperFit-'+k).disabled,key)
 }

 const ready=()=>p.evaluate(()=>world.toys.storybook.ready.then(()=>true))
 const digest=()=>p.evaluate(()=>Object.entries(world.toys.storybook.stock).map(([k,m])=>{
 const el=m.map.image,raw=el.getContext('2d').getImageData(0,0,el.width,el.height).data
 let h=1225
 for(let i=0;i<raw.length;i+=251)h=Math.imul(h^raw[i],16777619)
 return [k,h]
 }))
 await go('index.html');await p.waitForSelector('.mainbar');await ready()
 const baseline=await digest()
 await act('menu-edit');await act('other');await shot('editor')
 await choose('paperPic-guest','assets/6.jpg')
 await act('close');assert.deepStrictEqual(await digest(),baseline)
 if(!await p.locator('[data-go="other"]').count())await act('menu-edit')
 await act('other')
 const stamp=await p.evaluate(()=>{
 const c=document.createElement('canvas');c.width=c.height=200
 const g=c.getContext('2d');g.fillStyle='#f78634';g.beginPath();g.arc(100,100,90,0,2*Math.PI);g.fill()
 return c.toDataURL('image/png').split(',')[1]
 })
 for(const [k,file] of [['cover','assets/2.jpg'],['sky','assets/11.jpg'],['guest',{name:'cutout.png',mimeType:'image/png',buffer:Buffer.from(stamp,'base64')}],['village','assets/4.jpg'],['forest','assets/1.jpg']]){
 await choose('paperPic-'+k,file)
 }
 await p.selectOption('#paperFit-village','cover')
 await act('paperTab-1')
 await p.fill('#paperHeading','Snowfall');await p.fill('#bookTitle','我们的冬天')
 await p.fill('#paperFoot','2026 · 12 · 24')
 await p.fill('#paperLeft','冬夜的小屋\n点起了灯')
 await p.fill('#storyPage','新年快乐，\n今晚一起看雪吧！')
 await shot('text')
 await act('paperTry')
 await p.waitForFunction(()=>cam==='spread'&&!world.moving()&&world.toys.storybook.progress===1)
 await ready();await shot('custom')
 const result=await digest()
 const content=()=>p.evaluate(()=>JSON.stringify([C.book,C.page,C.popup]))
 const reference=await content()
 console.log('Correct surfaces repainted',result)
 result.forEach(([k,h],i)=>assert.notEqual(h,baseline[i][1],k))
 assert(await p.evaluate(()=>world.toys.storybook.stock.guest.map.image.getContext('2d').getImageData(0,0,1,1).data[3]===0))
 await p.reload();await p.waitForSelector('.mainbar');await ready()
 assert.equal(await content()===reference,true,'Book content did not persist')
 assert.deepStrictEqual(await digest(),result)
 console.log('All 5 images, transparency, texts and local reload OK')
 await act('letterEdit')
 const [download]=await Promise.all([p.waitForEvent('download'),act('export')])
 await download.saveAs('work/story-gift.html')
 await go('work/story-gift.html');await act('seal');await act('enter');await act('skip')
 await p.waitForFunction(()=>phase==='room');await ready()
 assert.equal(await content()===reference,true,'Gift lost book content')
 assert.deepStrictEqual(await digest(),result)
 const desk=await p.evaluate(()=>world.coords('table'))
 await p.mouse.click(desk.x,desk.y);await idle();await act('book')
 await p.waitForFunction(()=>world.toys.storybook.progress>.24&&world.toys.storybook.progress<1)
 await act('book');await p.waitForFunction(()=>world.toys.storybook.progress===0)
 await act('book');await p.waitForFunction(()=>world.toys.storybook.progress===1)
 await act('spread');await idle()
 assert.equal(await p.evaluate(()=>cam),'spread')
 await p.setViewportSize({width:390,height:844});await shot('phone')
 await p.locator('#topleft [data-go="back"]').click();await idle()
 assert(await p.evaluate(()=>cam==='table'&&game.open&&!$('editor')))
 await go('index.html');await p.waitForSelector('.mainbar')
 await act('menu-edit');await act('other');await shot('phone-editor')
 await act('close')
 const old=await p.evaluate(()=>{let config=JSON.parse(document.getElementById('data').textContent);delete config.popup;config.book='旧书名';return JSON.stringify({config,version:1})})
 await act('menu-view');await act('manage')
 const [picker]=await Promise.all([p.waitForEvent('filechooser'),act('import')])
 await picker.setFiles({name:'v1.json',mimeType:'application/json',buffer:Buffer.from(old)})
 await p.waitForFunction(()=>C.book==='旧书名'&&C.popup.left==='旧书名')
 assert.deepStrictEqual(errors,[])
 console.log('Recipient export, reversible opening, phone layout and legacy draft OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

