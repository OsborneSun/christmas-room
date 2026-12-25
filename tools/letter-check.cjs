// Run from the repository root. All tests use an isolated offline browser profile.
const { launchBrowser } = require('./browser.cjs')
const path=require('path'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('assert')
const dir='work/bells/',mode=process.argv[2]||'desktop',phone=mode.includes('phone'),gift=mode.includes('gift')
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await launchBrowser({ software: mode.includes('cpu') })
 try{
  const errors=[]
  const p=await browser.newPage({offline:true,viewport:phone?{width:390,height:844}:{width:1440,height:900},hasTouch:phone,isMobile:phone,deviceScaleFactor:phone?2:1})
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,480))})
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,600))})
  const act=a=>p.locator('[data-go="'+a+'"]').first().click({force:a==='seal'})
  const snap=async name=>{await p.waitForTimeout(350);await p.screenshot({path:dir+mode+'-'+name+'.jpg',quality:94});console.log(mode,name)}
  const wait=f=>p.waitForFunction(f,null,{timeout:45000})
  const settled=()=>wait(()=>!world.moving())
  await p.goto(pathToFileURL(path.resolve(gift?'收件人示例.html':'index.html')).href)
  if(gift){await act('seal');await act('enter');await act('skip')}
  else await p.waitForSelector('.mainbar')
  await p.evaluate(()=>world.toys.stationery.ready)
  console.log('software',await p.evaluate(()=>!!world.renderer.software))
  await p.evaluate(()=>boxView())
  await p.fill('#key','0000');await act('unlock');await wait(()=>$('error')?.textContent.includes('不对'))
  await p.fill('#key','1225');await act('unlock')
  await wait(()=>modal==='inBox'&&world.toys.lid.rotation.x< -1.96)
  assert(await p.evaluate(()=>world.toys.stationery.pick===0&&!world.toys.lid.children.some(c=>c.material?.map&&c.position.y<0)))
  await snap('inbox')
  const checkBtn=async text=>{
   const els=p.locator('button:visible')
   assert.equal(await els.count(),1)
   assert.equal(await els.innerText(),text)
   const r=await els.boundingBox(),v=p.viewportSize()
   assert(Math.abs(r.x+r.width/2-v.width/2)<3&&r.y>v.height*.82)
   assert.equal(await p.locator('#veil .panel,#veil .prose').count(),0)
  }
  await checkBtn('点击信封拿起')
  // Clicking the envelope inside the box picks it up (same as button)
  const hit=await p.evaluate(()=>{
   const v=world.toys.stationery.flap.localToWorld(new THREE.Vector3(0,3,55.4)).project(world.eye)
   const x=(1+v.x)*innerWidth/2,y=(1-v.y)*innerHeight/2
   return {x,y,action:world.pick(x,y)?.action,hit:document.elementFromPoint(x,y)?.id}
  })
  console.log('inBox hit',hit);assert.equal(hit.action,'pickupEnvelope');assert.equal(hit.hit,'viewport')
  if(phone)await p.touchscreen.tap(hit.x,hit.y);else await p.mouse.click(hit.x,hit.y)
  await wait(()=>modal==='inspectEnv'&&world.toys.stationery.pick===1)
  await checkBtn('点击信封拆开')
  assert.equal(await p.locator('.letter-tip').innerText(),'拖动信封看看正反面')
  assert.equal(await p.locator('.letter-tip.gone').count(),0)
  await snap('env-front')
  // Tapping the floating envelope without dragging must NOT trigger unseal
  const v=p.viewportSize()
  if(phone)await p.touchscreen.tap(v.width/2,v.height*.45);else await p.mouse.click(v.width/2,v.height*.45)
  await p.waitForTimeout(250)
  assert.equal(await p.evaluate(()=>modal),'inspectEnv')
  // Drag the envelope smoothly to rotate ~180° and view the hand-drawn back
  await p.evaluate(()=>{
   const target=Math.PI
   for(let i=0;i<30;i++)world.toys.stationery.dragEnvelope((target/30)*(Math.min(innerWidth,innerHeight)/3.3),0)
   world.toys.stationery.endDrag()
   hideLetterTip()
  })
  await wait(()=>Math.abs(Math.cos(world.toys.stationery.envYaw)+1)<.08)
  assert.equal(await p.locator('.letter-tip.gone').count(),1)
  await snap('env-back')
  const envCorners=await p.evaluate(()=>{
   const env=world.toys.stationery.pocket.parent,header=document.querySelector('.letter-hint').getBoundingClientRect()
   const pts=[[-78,-55],[78,-55],[78,55],[-78,55]].map(([x,z])=>{
    const pt=env.localToWorld(new THREE.Vector3(x,-0.86,z)).project(world.eye)
    return [(1+pt.x)*innerWidth/2,(1-pt.y)*innerHeight/2]
   })
   return {pts,visible:pts.every(([x,y])=>x>0&&y>0&&x<innerWidth&&y<innerHeight&&y<header.top)}
  })
  console.log('envBack corners',envCorners)
  assert(envCorners.visible)
  // Click persistent button to unseal (must align back to front, open flap, draw card front)
  await act('unfold')
  await wait(()=>modal==='private'&&world.toys.stationery.elapsed>=1.8)
  await checkBtn('点击贺卡翻面')
  assert.equal(await p.locator('.letter-tip').innerText(),'拖动贺卡看看正反面')
  assert(await p.evaluate(()=>world.toys.stationery.flip<.01))
  await snap('front')
  // Test mouse drag rotation on the greeting card
  await p.mouse.move(v.width*.5,v.height*.45)
  await p.mouse.down()
  await p.mouse.move(v.width*.5+90,v.height*.45,{steps:8})
  await p.mouse.up()
  await p.waitForTimeout(250)
  assert(await p.evaluate(()=>Math.abs(world.toys.stationery.cardYaw)>.25))
  assert.equal(await p.locator('.letter-tip.gone').count(),1)
  // Click flip button -> smoothly lands on writing back side
  await act('turnCard')
  await wait(()=>Math.abs(world.toys.stationery.flip-1)<.001)
  await snap('back')
  const corners=await p.evaluate(()=>{
   const c=world.toys.stationery.card,header=document.querySelector('.letter-hint').getBoundingClientRect()
   const pts=[[-50,-70],[50,-70],[50,70],[-50,70]].map(([x,z])=>{
    const pt=c.localToWorld(new THREE.Vector3(x,0,z)).project(world.eye)
    return [(1+pt.x)*innerWidth/2,(1-pt.y)*innerHeight/2]
   })
   return {pts,visible:pts.every(([x,y])=>x>0&&y>0&&x<innerWidth&&y<innerHeight&&y<header.top)}
  })
  console.log('cardBack corners',corners)
  assert(corners.visible)
  // Click blank space -> must physically put card in envelope, close flap, place envelope in box, then close lid, then return to table
  await p.mouse.click(17,120)
  await wait(()=>modal==='closing')
  // While card/envelope is still being put away, lid must stay wide open!
  await p.waitForTimeout(800)
  assert(await p.evaluate(()=>world.toys.stationery.elapsed>0&&world.toys.lid.rotation.x< -1.95))
  await wait(()=>cam==='table'&&!modal&&!world.moving())
  assert(await p.evaluate(()=>!game.unseal&&world.toys.stationery.elapsed===0&&world.toys.stationery.pick===0&&world.toys.lid.rotation.x===0))
  await snap('returned')
  // Also test Escape directly from inspectEnv (pickup -> Escape -> lowers into box -> closes lid -> table)
  await act('box');await wait(()=>modal==='inspectTin')
  assert.equal(await p.locator('.letter-tip').innerText(),'旋转看冬青信匣')
  assert(await p.evaluate(()=>world.toys.tin.lift===1&&world.toys.lid.rotation.x===0&&!$('key')))
  await snap('inspect-tin')
  await p.waitForSelector('[data-go=openTin]')
  await checkBtn('点击盒子打开')
  await act('openTin');await wait(()=>modal==='inBox'&&world.toys.lid.rotation.x< -1.96)
  await act('pickupEnvelope');await wait(()=>modal==='inspectEnv'&&world.toys.stationery.pick===1)
  await p.keyboard.press('Escape')
  await wait(()=>cam==='table'&&!modal&&!world.moving())
  assert(await p.evaluate(()=>world.toys.lid.rotation.x===0&&world.toys.stationery.pick===0))
  assert.deepStrictEqual(errors,[])
  console.log('PASSED',mode)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
