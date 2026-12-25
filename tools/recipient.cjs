const { launchBrowser } = require('./browser.cjs')
const path=require('path'),{pathToFileURL}=require('url'),assert=require('assert')
;(async()=>{
const b=await launchBrowser({ software: process.argv.includes('--software') })
try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 p.setDefaultTimeout(22000);let errors=[];p.on('pageerror',e=>errors.push(e.message));const go=a=>p.click('[data-go="'+a+'"]',{force:a==='seal'})
 await p.goto(pathToFileURL(path.resolve('收件人示例.html')).href)
 assert(await p.locator('#editor').count()===0)
 await go('seal');await go('enter');if(!process.argv.includes('--intro'))await go('skip')
 await p.waitForFunction(()=>phase==='room',null,{timeout:30000})
 await p.screenshot({path:'work/giftRoom.png'})
 let c=await p.evaluate(()=>world.coords('carousel'));await p.mouse.click(c.x,c.y);await p.waitForFunction(()=>game.spin&&!world.moving());await go('book');await p.waitForTimeout(500)
 await p.screenshot({path:'work/backup.png'});await go('box');await p.fill('#key','1225');await go('unlock');await go('pickupEnvelope');await go('unfold');await p.waitForSelector('[data-go=turnCard]');await p.keyboard.press('Escape');await p.waitForFunction(()=>cam==='table');console.log(await p.evaluate(()=>[game.spin,game.open,!!world.renderer.software,!!game.unlock,cam]))
 assert(await p.evaluate(()=>game.spin&&game.open&&!!game.unlock&&cam==='table'));assert.deepStrictEqual(errors,[])
 console.log('Offline gift OK')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
