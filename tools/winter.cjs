// Offline regression for the bell performance, parcel lid clearance and touch regions.
const { launchBrowser } = require('./browser.cjs')
const path=require('path'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
 const software=process.argv.includes('--software')
 const b=await launchBrowser({ software })
 const gift=process.argv.includes('--recipient'),save=process.argv.includes('--preview'),errors=[]
 try{
 const p=await b.newPage({offline:true,viewport:{width:1536,height:864}})
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 p.on('console',m=>{
 if(software&&m.text().trim()==='THREE.WebGLRenderer: Error creating WebGL context.')return
 if(m.type()==='error')errors.push(m.text().slice(0,320))
 })
 await p.addInitScript(()=>{
 window.stamp=5000;performance.now=()=>window.stamp
 const raf=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>f.name==='draw'?0:raf(f)
 })
 const tick=dt=>p.evaluate(dt=>{window.stamp+=dt;world.run()},dt)
 const click=id=>p.click('[data-go="'+id+'"]',{force:true})
 const snap=async name=>{if(save){await p.mouse.move(2,2);await p.screenshot({path:'预览/'+name+'.jpg',quality:95})}}
 const pick=id=>p.evaluate(id=>{
 const c=world.coords(id);return {...c,action:world.pick(c.x,c.y)?.action}},id)
 const hit=async(id,expected=id)=>{
 const c=await pick(id)
 assert.equal(c.action,expected,id+' => '+JSON.stringify(c))
 await p.mouse.click(c.x,c.y)
 }
 const back=async()=>{await click('back');await tick(1500)}
 const resize=async(width,height)=>{
 await p.setViewportSize({width,height});await p.waitForFunction(()=>world.eye.aspect===innerWidth/innerHeight);await tick(60)
 }
 const state=()=>p.evaluate(()=>{
 const get=name=>world.scene.getObjectByName(name)
 return [cam,C.aurora,get('sleigh').visible,Math.abs(get('casement1').rotation.y)>1.6,get('window').children.some(o=>o.isLineSegments&&o.visible),C.lights]
 })
 await p.goto(pathToFileURL(path.resolve(gift?'收件人示例.html':'index.html')).href)
 if(gift){await click('seal');await click('enter');await click('skip')}
 else await p.waitForSelector('.mainbar')
 await p.waitForTimeout(550);await tick(80)
 assert(await p.evaluate(()=>!('fireText' in C)&&!$('wish')&&!world.coords('window')&&!world.coords('mouse')))
 assert.equal(await p.locator('#editor').count(),gift?0:1)
 assert.equal(await p.evaluate(()=>!!world.renderer.software),software)
 await snap('01_客厅全景')
 const initial=await state()
 const counts=()=>p.evaluate(()=>{
 const objects=world.scene.getObjectByName('tree').children
 return ['bauble-','frost-star-','mochi-'].map(prefix=>objects.filter(o=>o.name.startsWith(prefix)&&o.visible).length)
 })
 const checkPhotos=()=>p.evaluate(()=>{
 const missed=[]
 for(let i=0;i<C.photos.length;i++){
 const id='photo-'+i,photo=world.scene.getObjectByName(id)
 // The printed area now follows the original photo's aspect ratio.
 const print=photo.children.find(o=>o.isMesh&&o.material.map&&o.material.isMeshBasicMaterial&&o.name!=='Photo caption')
 print.geometry.computeBoundingBox()
 const {x:width,y:height}=print.geometry.boundingBox.getSize(new THREE.Vector3())
 for(const x of [-.48,0,.48])for(const y of [-.48,0,.48]){
 const v=print.localToWorld(new THREE.Vector3(width*x,height*y,0)).project(world.eye)
 const action=world.pick((1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2)?.action
 if(action!==id)missed.push([id,x,y,action])
 }}
 return missed
 })
 assert.deepEqual(await counts(),[24,0,0])
 await hit('star');await tick(1100);assert.deepEqual(await state(),initial)
 assert.deepEqual(await counts(),[0,17,17])
 assert.equal(await p.evaluate(()=>world.coords('photo-0')),null)
 await p.locator('#ornamentMix').press('End');await tick(900)
 assert.deepEqual(await counts(),[0,34,0])
 await hit('tree');await tick(1100)
 assert.equal((await state()).at(-1),false);assert.deepEqual(await counts(),[0,34,0])
 await hit('tree');await tick(1100)
 await hit('star');await tick(1600);assert.deepEqual(await state(),initial)
 assert.deepEqual(await counts(),[24,0,0]);assert.deepEqual(await checkPhotos(),[])
 const pane=await p.evaluate(()=>{
 const q=new THREE.Vector3(2364,1260,-650).project(world.eye)
 return [(1+q.x)*innerWidth/2,(1-q.y)*innerHeight/2]})
 await p.mouse.click(...pane);await tick(2100);assert.deepEqual(await state(),initial)
 await p.evaluate(()=>handle('hint'));await tick(70)
 assert.equal(await p.locator('.pin:is([data-go="window"],[data-go="mouse"])').count(),0)
 assert.equal(await p.locator('.pin[data-go="star"]').count(),1)
 assert.equal(await p.locator('.pin[data-go="bell"]').count(),1)
 await p.evaluate(()=>handle('hint'));await tick(80)
 await hit('bell');await tick(1100)
 assert(await p.evaluate(()=>{let r=world.scene.getObjectByName('casement1').rotation.y;return r<-.15&&r>-1.6}))
 await tick(3540)
 assert.deepEqual(await state(),['window',true,true,true,true,true])
 await snap('08_铃响开窗')
 await tick(5040);await tick(1150)
 assert.deepEqual(await state(),initial)
 await p.evaluate(()=>C.aurora=false);await hit('bell');await tick(3000)
 assert.deepEqual(await state(),['window',false,true,true,true,true])
 await back();assert.deepEqual(await state(),['room',false,false,false,false,true])
 await p.evaluate(()=>C.aurora=true)
 await hit('cat');await tick(1100);await tick(740)
 assert.equal(await p.locator('#dock [data-go^=pet-]').count(),3)
 await snap('04_壁炉与猫')
 const eye=()=>p.evaluate(()=>world.friends.kitten.getObjectByName('hearth-cat').userData.aperture)
 assert.equal(await eye(),0)
 for(const part of ['head','body','tail']){
 await hit('pet-'+part);await tick(790)
 assert.equal(await p.evaluate(()=>cam),'cat')
 assert(await eye()>.68)
 await tick(4100);assert.equal(await eye(),0)
 }
 await tick(1800);await snap('05_炉边小憩')
 const bounce=async()=>{
 await hit('lion');await tick(300)
 assert(await p.evaluate(()=>cam==='room'&&!world.moving()&&world.scene.getObjectByName('lion').position.y>40))
 if(save)await snap(await p.evaluate(()=>portrait)?'06_竖屏小熊回弹':'06_小熊回弹')
 await tick(600)
 assert(await p.evaluate(()=>cam==='room'&&!world.moving()&&world.scene.getObjectByName('lion').position.y===5))
 }
 await back();await bounce()
 if(!gift)await click('fold')
 for(let i=0;i<6;i++)await hit('gift-'+i)
 await tick(1150)
 const gap=await p.evaluate(()=>{
 // Sweep the actual lid (including instanced ribbon and Blender trim) in desk coordinates.
 const lid=world.scene.getObjectByName('parcelLid-5'),desk=world.desk.parent
 const toDesk=desk.matrixWorld.clone().invert(),angle=lid.rotation.x
 const m=new THREE.Matrix4(),inst=new THREE.Matrix4(),v=new THREE.Vector3()
 let min=Infinity
 for(let n=0;n<=120;n++){
 lid.rotation.x=n/120*angle;lid.updateMatrixWorld(true)
 lid.traverse(o=>{
 if(!o.isMesh)return
 for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
 m.multiplyMatrices(toDesk,o.matrixWorld)
 if(o.isInstancedMesh){o.getMatrixAt(k,inst);m.multiply(inst)}
 const a=o.geometry.attributes.position
 for(let i=0;i<a.count;i++)min=Math.min(min,v.fromBufferAttribute(a,i).applyMatrix4(m).z)
 }
 })
 }
 return min-313
 })
 console.log('Scarf lid gap in front of table, mm:',gap)
 assert(gap>0)
 await p.evaluate(()=>$('notice').classList.remove('show'))
 await tick(430);await snap('09_六份礼物')
 for(let i=0;i<6;i++)await hit('gift-'+i)
 await tick(1050)
 assert(await p.evaluate(()=>!game.gifts.size&&Array.from({length:6},(_,i)=>
  !world.scene.getObjectByName('prize-'+i).visible&&world.scene.getObjectByName('parcelLid-'+i).rotation.x===0).every(Boolean)))
 await resize(390,844)
 await bounce()
 await hit('star');await tick(1050)
 assert.deepEqual(await counts(),[0,34,0])
 await p.locator('#ornamentMix').press('Home');await tick(1050)
 assert.deepEqual(await counts(),[0,0,34])
 await hit('star');await tick(280);await hit('star');await tick(175);await hit('star');await tick(1050)
 assert.deepEqual(await counts(),[24,0,0])
 await tick(600);assert.deepEqual(await checkPhotos(),[])
 // Pan until the bell is in reach in the portrait overview.
 for(let n=0;n<5;n++){
 const c=await pick('bell');if(c.x<361)break
 await p.mouse.move(330,320);await p.mouse.down();await p.mouse.move(63,320,{steps:6});await p.mouse.up();await tick(80)
 }
 const bell=await pick('bell');console.log('Phone bell',bell)
 assert(bell.x>0&&bell.x<390&&bell.y>0&&bell.y<844)
 await hit('bell');await tick(4490)
 assert.deepEqual(await state(),['window',true,true,true,true,true])
 await snap('10_竖屏窗景')
 await back()
 await p.evaluate(()=>feature('cat'));await tick(1320)
 for(const part of ['head','body','tail']){
  await hit('pet-'+part);await tick(710);assert.equal((await state())[0],'cat')
  assert(await eye()>.68)
  await tick(4100)
  assert.equal(await eye(),0)
 }
 assert(await p.evaluate(()=>[...document.querySelectorAll('.pet button')].every(o=>{const r=o.getBoundingClientRect();return r.left>0&&r.right<=innerWidth&&r.bottom<=innerHeight})))
 assert.deepEqual(errors,[])
 console.log('Bell, return, animals, gifts and portrait OK',gift?'recipient':'editor')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
