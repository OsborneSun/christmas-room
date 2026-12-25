// A smoothly interpolated 3D noise field. R and G hold adjacent Z slices.
// One lookup per octave, no per-pixel random hash loop or external assets.
function fireNoise(T){
 const pixels=new Uint8Array(256*256*4)
 let seed=7601
 for(let j=0;j<pixels.length;j+=4){
 seed=Math.imul(seed,1664525)+1013904223|0
 pixels[j]=seed>>>24;pixels[j+3]=255
 }
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
 pixels[(x+y*256)*4+1]=pixels[4*(((x+37)&255)+((y+17)&255)*256)]
 }
 const tex=new T.DataTexture(pixels,256,256,T.RGBAFormat)
 tex.magFilter=tex.minFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true
 return tex
}

function buildFlame(a,fire){
 const {T,mesh,renderer}=a
 if(renderer.software)return simpleFlame(a,fire)
 const uniforms={field:{value:fireNoise(T)},power:{value:0},clock:{value:0},steps:{value:24}}
 const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`
 varying vec3 entry,origin;
 void main(){
 entry=position;
 // Hearth and fire are unscaled, translation-only groups.
 origin=cameraPosition-modelMatrix[3].xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform sampler2D field;
 uniform float power,clock,steps;
 varying vec3 entry,origin;
 float noiseAt(vec3 p){
 vec3 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 vec2 uv=i.xy+vec2(37.,17.)*i.z+f.xy;
 vec2 pair=texture2D(field,(uv+.5)/256.).rg;
 return mix(pair.x,pair.y,f.z)-.5;
 }
 void main(){
 vec3 ray=normalize(entry-origin);
 const vec3 halfSize=vec3(367.,304.,183.);
 vec3 end=(sign(ray)*halfSize-entry)/(ray+vec3(.000001));
 float stride=min(min(end.x,end.y),end.z)/steps;
 float height=184.+444.*power;
 float spread=.66+.61*power;
 float t=clock;
 float lift=t*2.32;
 float lean=sin(t*1.78)*.12+sin(t*3.05+.81)*.068;
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 vec3 p=entry+ray*stride*(.24+.52*jitter);
 vec4 acc=vec4(0.);
 for(int i=0;i<36;i++){
 if(float(i)>=steps||acc.a>.992)break;
 float h=(p.y+304.)/height;
 vec2 xz=p.xz/vec2(222.*spread,135.);
 p+=ray*stride;
 if(h>1.18)continue;
 vec3 uv=vec3(xz.x*2.73,xz.y*.79,h*3.02-lift);
 float eddy=noiseAt(uv+vec3(2.4,1.5,.24*t));
 float roll=noiseAt(uv*1.54+vec3(35.,3.2,-.39*t));
 float fold=noiseAt(uv*3.32+vec3(eddy*1.65,31.,-.8*t));
 float tongue=noiseAt(vec3(uv.x*4.3+roll*2.,uv.y*1.5,uv.z*2.7-t*1.2));
 float heat=eddy+.58*roll+.43*fold+.25*tongue;
 vec2 d=xz+vec2(h*lean+(eddy+.48*roll)*(.26+.72*h),roll*.48);
 // The centre plume and two shorter tongues have a shared rising flow.
 float taper=length(d*vec2(1.37,1.06))+.89*h;
 float left=length((d+vec2(.71-h*.23,.13))*vec2(1.98,1.19))+1.28*h+.12;
 float right=length((d-vec2(.68-h*.18,-.09))*vec2(2.0,1.36))+1.16*h+.162;
 float front=.836-min(taper,min(left,right))+.695*heat-.018*abs(fold);
 float edge=(1.-smoothstep(.85,1.04,h))*(1.-smoothstep(.75,1.,abs(xz.y)*.75));
 float fuel=smoothstep(-.057,.162,front)*edge;
 float optical=1.-exp(-fuel*stride*.0125*min(1.,power*4.));
 vec3 c=mix(vec3(1.,.38,.088),vec3(1.,.68,.271),smoothstep(-.14,.2,front));
 c=mix(c,vec3(1.,.943,.697),smoothstep(.05,.435,front+.13*heat-.045*h));
 acc+=vec4(c,1.)*(1.-acc.a)*optical;
 }
 if(acc.a<.003)discard;
 gl_FragColor=vec4(acc.rgb/acc.a,acc.a);
 }`})
 // Heat reaches the iron grate through a broken bed of coals.
 const bed=a.flat(fire,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`varying vec2 v;
 void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 v;uniform sampler2D field;uniform float power,clock;
 void main(){
 vec2 p=2.*v-1.;
 float fade=1.-smoothstep(.52,1.,length(p*vec2(1.,.9)));
 float lump=texture2D(field,v*vec2(.13,.056)).r;
 float dust=texture2D(field,v*vec2(.38,.18)).g;
 float pulse=texture2D(field,v*vec2(.028,.017)+vec2(clock*.004,clock*.002)).g;
 float a=clamp(lump*.51+dust*.18+pulse*.31,0.,1.);
 vec3 c=mix(vec3(.065,.023,.009),vec3(.93,.216,.028),smoothstep(.27,.7,a)*power);
 c+=vec3(.29,.52,.125)*power*smoothstep(.61,.84,a);
 gl_FragColor=vec4(c,fade);
 }`}),0,191,166,869,351)
 bed.renderOrder=-3;bed.name='Fire · cinders'
 const box=mesh(fire,new T.BoxGeometry(734,608,366),m,0,547,-5)
 box.receiveShadow=false;box.name='Fire · volume'
 return (t,q)=>{
 box.visible=q>.001
 uniforms.clock.value=t;uniforms.power.value=q;uniforms.steps.value=[14,23,34][C.quality]
 }
}

// Reduced geometry for the canvas rasterizer on devices without WebGL.
function simpleFlame(a,fire){
 const {T,mesh}=a,parts=[]
 for(let i=0;i<10;i++){
 const g=new T.SphereGeometry(1,7,10),att=g.attributes.position
 for(let j=0;j<att.count;j++){
 const h=(att.getY(j)+1)*.5
 att.setXYZ(j,att.getX(j)*(1-h)+.32*Math.sin(h*8+i)*h,h,att.getZ(j)*(1-h))
 }
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false})
 parts.push(mesh(fire,g,m,(i%5-2)*56,239,i<5?18:124))
 }
 return (t,q)=>parts.forEach((f,i)=>{
 let h=(420-83*Math.abs(i%5-2))*(.84+.21*Math.sin(i*7+t*5)+.09*Math.sin(t*8+i*.4))
 f.visible=q>.01;f.rotation.z=.17*Math.sin(t*3+i)
 f.scale.set(86*Math.sqrt(q),h*Math.sqrt(q),90*q)
 })
}


function charcoal(a){
 const {T,surface,texture}=a
 let seed=94
 function random(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 const cracks=texture(256,512,(c,w,h)=>{
 c.fillStyle='#000';c.fillRect(0,0,w,h)
 for(let i=0;i<108;i++){
 let x=random()*w,y=random()*h
 c.beginPath();c.moveTo(x,y)
 for(let k=0;k<7;k++){
 x+=random()*8-4;y+=random()*7;c.lineTo(x,y)
 }
 c.lineWidth=.4+random()*1.7;c.strokeStyle=i%6?'#77270d':'#ffa632';c.stroke()
 }
 }).map
 const m=surface(256,512,(c,w,h)=>{
 c.fillStyle='#160e0d';c.fillRect(0,0,w,h)
 for(let i=0;i<2400;i++){
 let x=random()*w,y=random()*h
 c.fillStyle=['#80583946','#f6bc751a','#00000060','#0706085d'][i%4]
 c.fillRect(x,y,random()*4,random()*46)
 }
 c.globalAlpha=.34;c.drawImage(cracks.image,0,0)
 })
 m.emissive.setHex(0xff9d57);m.emissiveMap=cracks
 m.bumpMap=m.map;m.bumpScale=3.8;m.specular.setHex(0x0a0808)
 return m
}
