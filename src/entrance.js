// The pink spiral is made from the 1,580 lights of the real fir.
// Each point travels back to its own wire position before the camera pulls out.
function makeEntrance(a,tree,lens){
 const {S,eye,T,V,place,renderer}=a
 const {bulbsObj,uniforms}=tree,att=bulbsObj.geometry.attributes.position,base=att.array.slice()
 const riseStart=6.02,stagger=3.7,riseDuration=3.2
 const tipTime=riseStart+stagger*(att.count-1)/att.count+riseDuration
 const mat=bulbsObj.material,stages={gap:{value:1},star:{value:new T.Vector2()},aspect:{value:1},flash:{value:0}}
 const curtain=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:stages,depthTest:false,depthWrite:false,transparent:true,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v; uniform vec2 star;uniform float gap,aspect,flash;
 void main(){
 vec2 q=(v-star)*vec2(aspect,1.);
 float dist=length(q);
 float lift=smoothstep(.015+min(dist,.95)*.22,.78+min(dist,.95)*.22,gap);
 float ca=1.-lift;
 float spark=flash*(exp(-6.*dist)*.96+exp(-21.*dist)*.89);
 vec3 night=mix(vec3(.012,.008,.031),vec3(.098,.028,.109),exp(-length((v-.5)*vec2(aspect,1.))*2.4));
 float dust=fract(sin(dot(floor(v*vec2(630.*aspect,630.)),vec2(12.979,71.43)))*15621.);
 night+=vec3(1.,.86,.66)*step(.99939,dust)*.58;
 gl_FragColor=vec4(night+spark*vec3(1.34,.81,.38),ca);
 }`}))
 curtain.name='Winter night';curtain.frustumCulled=false;curtain.renderOrder=500;curtain.visible=false;curtain.userData.curtain=true
 if(!renderer.software)S.add(curtain)
 // Sample two mirrored lobes. Keep the rim loose and give the inner lights more depth.
 const points=[],g=new T.BufferGeometry(),half=new T.Path()
 half.moveTo(0,.35)
 half.bezierCurveTo(.18,1.04,1,.97,1,.32)
 half.bezierCurveTo(1,-.11,.48,-.45,0,-.9)
 const rim=26,fill=48
 for(const side of [-1,1]){
 for(let i=0;i<rim+fill;i++){
 const seed=i+side*37
 const u=i<rim?(i+.5)/rim:((i-rim)*.618034+.25*side+1)%1
 const p=half.getPoint(u)
 const r=i<rim?.93+.07*sinSeed(seed*seed):.9*Math.sqrt((i-rim+.5)/fill)
 const z=.38*Math.sqrt(1-r*r)*Math.sin(seed*13.71)
 points.push(side*p.x*r,p.y*r,z)
 }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 // Share the tree's light shader, sparkle attributes and timing. Only the fade is independent.
 for(const key of ['phase','size','tint'])g.setAttribute(key,bulbsObj.geometry.getAttribute(key))
 const heartMat=mat.clone()
 heartMat.uniforms={...uniforms,uBorn:{value:0}};heartMat.depthTest=false
 const heart=place(tree.tree,new T.Points(g,heartMat))
 heart.renderOrder=502;heart.frustumCulled=false;heart.visible=false
 let active=false
 // Before the star is reached the only draw calls are the night sky, the wire and the heart.
 for(let o of [bulbsObj,curtain,heart])o.layers.enable(1)
 const ray=V()
 function reset(){
 if(!active)return
 active=false;eye.layers.set(0);att.array.set(base);att.needsUpdate=true;curtain.visible=heart.visible=false
 mat.depthTest=true;uniforms.uDream.value=0;uniforms.uBorn.value=1;bulbsObj.renderOrder=0
 S.userData.night=0
 }
 function play(t){
 active=true;eye.layers.set(t<20.15?1:0)
 const side=smooth((t-13.1)/1.55),move=smooth((t-18.0)/2.65),pull=smooth((t-20.95)/4.25)
 const warm=smooth((t-18.35)/2.05),back=smooth((t-17.4)/3.3),reveal=smooth((t-20.15)/2.45)
 const path=V(-1330+560*side,1490,5450+220*side)
 const aim=V(-962+(portrait?0:575)*side,1400+(portrait?-1315:0)*side,300)
 let fov=portrait?48+side*18:37.5
 const near=V(-954,2466,1335),tip=V(-962,2482,300)
 path.lerp(near,move);aim.lerp(tip,move);fov=lerp(fov,portrait?45:35,move)
 if(pull>0){
 const home=lens.home()
 path.lerp(home.eye,pull);aim.lerp(home.aim,pull)
 path.x-=155*Math.sin(PI*pull);path.y+=121*Math.sin(PI*pull)
 fov=lerp(fov,home.fov,pull)
 }
 eye.position.copy(path);eye.lookAt(aim);eye.fov=fov;eye.updateProjectionMatrix();eye.updateMatrixWorld()
 ray.set(-962,2564,300).project(eye)
 stages.star.value.set(.5+.5*ray.x,.5+.5*ray.y)
 stages.gap.value=reveal;stages.aspect.value=eye.aspect;stages.flash.value=Math.exp(-((t-20.55)**2)/.2)
 curtain.visible=reveal<1;S.userData.night=1-reveal
 bulbsObj.renderOrder=reveal<1?501:0;mat.depthTest=t>20.55
 uniforms.uBorn.value=smooth((t-5.52)/1.7)
 uniforms.uDream.value=1-warm
 // Finish forming the heart as the last light reaches the tip; at 18s swell and condense into the Christmas star.
 const bloom=smooth(1+(t-tipTime)/.4),fade=1-smooth((t-19.35)/1.25)
 const swell=1+.34*Math.sin(PI*clamp((t-18.0)/1.45))
 heart.visible=bloom*fade>.002
 if(heart.visible){
 heartMat.uniforms.uBorn.value=bloom*fade*(1-.8*warm)
 heart.position.y=lerp(lerp(2480,2635,bloom),tree.top.position.y,warm)
 heart.scale.setScalar(166*(.72+.28*bloom)*swell*(1+.03*Math.sin(t*3))*(1-.91*warm))
 heart.lookAt(eye.position)
 heart.rotateY(.28*Math.sin((t-14)*1.3))
 }
 for(let i=0;i<att.count;i++){
 let q=i/att.count,b=3*i
 if(back>=1){att.array[b]=base[b];att.array[b+1]=base[b+1];att.array[b+2]=base[b+2];continue}
 const rise=smooth((t-riseStart-q*stagger)/riseDuration),r=(1-q)*897+47
 const spread=sinSeed(i),drift=(t-6)*(.53+.16*spread)*(1-back)
 let spin=q*tau*5.41+drift
 if(i%3)spin+=i*2.39996
 let dist=lerp(750*spread,r*(i%3?.44+.69*spread:1),rise)
 let y=lerp(204+82*spread,306+2146*q+Math.sin(i*491)*35,rise)+Math.cos(spin)*46
 att.array[b]=lerp(Math.sin(spin)*dist,base[b],back)
 att.array[b+1]=lerp(y,base[b+1],back)
 att.array[b+2]=lerp(Math.cos(spin)*dist,base[b+2],back)
 }
 att.needsUpdate=true
 }
 function sinSeed(i){return .5+.5*Math.sin(i*71.443)}
 return {play,reset}
}
