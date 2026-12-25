// Interior finish and indirect light. The same world-space fields follow
// the lamp, candles and hearth through every lens move.
function warmInterior(a){
 const {S,tick,renderer,mat,wood,walnut,dark,floor,wallpaper,stone,rug,tartan,runner,gold}=a
 const finish=(m,kind,relief=0)=>{
 m.userData.finish=kind
 if(relief&&m.map){m.bumpMap=m.map;m.bumpScale=relief}
 return m
 }
 for(let m of [wood,walnut,dark])finish(m,'TIMBER',1.35)
 finish(floor,'FLOOR',1.65);floor.shininess=29
 finish(stone,'BRICK',6.6)
 finish(wallpaper,'PAPER',1.8)
 for(let m of [rug,tartan,runner]){
 finish(m,'LINEN',.72)
 m.shininess=6;m.specular.setHex(0x030303)
 }
 finish(mat(gold),'BRASS')
 for(let col of [0x9c6829,0xfdd08a,0xffc666])finish(mat(col),'BRASS')
 for(let col of [0x8c1020,0xae1223,0x7b1613])finish(mat(col),'LINEN')
 const curtains=S.getObjectByName('window')
 curtains.traverse(o=>{
 if(o.material?.specular?.getHex()===0x60170c){
 finish(o.material,'VELVET');o.material.specular.setHex(0x30100a)
 }
 })
 // Soft contact under trim, chair legs and Christmas packages.
 for(let x of [-460,460])for(let z of [-220,220])a.shade(x,z,238,219,7,S.getObjectByName('table'))
 a.shade(0,0,565,467,7,S.getObjectByName('lamp'))
 a.shade(-1860,894,1167,978)
 a.shade(624,38,1820,721)
 if(renderer.software)return
 const heat={value:0},reading={value:1},twinkle={value:1}
 const firWave={value:10},firOnTarget={value:1},firCol={value:0},firMagic={value:0},firTime={value:0}
 tick.push((_,dt)=>{
 heat.value=a.heat||0
 reading.value=lerp(reading.value,+game.reading,clamp(dt*8))
 twinkle.value=lerp(twinkle.value,+C.lights,clamp(dt*3.5))
 if(a.treeFX){
  firWave.value=a.treeFX.wave
  firOnTarget.value=a.treeFX.on
  firCol.value=a.treeFX.col
  firMagic.value=a.treeFX.magic
  firTime.value=a.treeFX.time
 }
 })
 const seen=new Set()
 S.traverse(o=>{
 const m=o.material
 if(!m||seen.has(m)||!m.isMeshPhongMaterial&&!m.isMeshLambertMaterial)return
 seen.add(m)
 const kind=m.userData.finish||'COMMON'
 const previous=m.onBeforeCompile,cache=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>cache+'|winter-'+kind
 m.onBeforeCompile=function(shader,r){
 previous.call(this,shader,r)
 Object.assign(shader.uniforms,{hearth:heat,lampOn:reading,firOn:twinkle,firWave,firOnTarget,firCol,firMagic,firTime})
 shader.vertexShader='varying vec3 roomPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 vec4 localRoom=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 localRoom=instanceMatrix*localRoom;
 #endif
 roomPoint=(modelMatrix*localRoom).xyz;
 #include <project_vertex>`)
 shader.fragmentShader='#define FINISH_'+kind+'\n'+`
 varying vec3 roomPoint;
 uniform float hearth,lampOn,firOn,firWave,firOnTarget,firCol,firMagic,firTime;
 float spill(vec3 p,vec3 source,vec3 radius){
 vec3 d=(p-source)/radius;return exp(-dot(d,d));
 }
 `+shader.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',winterLight)
 }
 })
}

const winterLight=`
 vec3 p=roomPoint*.001;
 vec3 viewRay=normalize(cameraPosition-roomPoint);
 // Keep the room and its close-ups at the same exposure. Only soften the
 // corners and the contact area just above the floor.
 float side=1.-smoothstep(1.05,3.27,abs(p.x));
 float shadow=.94+.06*side;
 shadow*=.88+.12*smoothstep(0.,.07,p.y);
 float bounce=spill(p,vec3(.625,.49,-.08),vec3(.76,.79,.81))*hearth;
 // Synchronise local tree-light illumination with the exact bottom-to-top / top-to-bottom light wave.
 float treeH=clamp((p.y-.29)/2.11,0.,1.);
 float waveMask=mix(
  1.-smoothstep(0.,.24,firWave-(1.-treeH)*.76),
  smoothstep(0.,.24,firWave-treeH*.76),
  firOnTarget
 );
 float localFir=clamp(waveMask+firMagic*.62,0.,1.45);
 float bulbPhase=p.y*9.4+p.x*7.1+p.z*6.3+sin(firTime*.85+p.y*4.1)*.4;
 vec3 warmTree=vec3(1.,.79,.45);
 vec3 colorTree=mix(
  mix(vec3(1.,.30,.34),vec3(.32,.68,1.),.5+.5*sin(bulbPhase)),
  mix(vec3(.36,1.,.60),vec3(1.,.78,.26),.5+.5*cos(bulbPhase*1.37+1.2)),
  .5+.5*sin(bulbPhase*.73+2.1)
 );
 vec3 treeTint=mix(warmTree,colorTree,firCol);
 float fir=spill(p,vec3(-1.06,1.52,.3),vec3(.98,1.22,1.12))*localFir;
 #if !defined(FINISH_SLEIGH)
 outgoingLight*=shadow;
 outgoingLight+=diffuseColor.rgb*(bounce*vec3(.39,.144,.04)+fir*mix(vec3(.14,.089,.018),treeTint*.13,firCol));
 #endif
 #if defined(FINISH_PAPER)
 float corner=smoothstep(2.18,3.12,abs(p.x));
 float top=smoothstep(2.35,3.25,p.y);
 float along=spill(p,vec3(-1.1,1.87,-.57),vec3(1.59,1.47,.55));
 outgoingLight*=1.-.64*corner-.26*top;
 outgoingLight+=diffuseColor.rgb*(.11+firOn*.32)*along*mix(vec3(1.,.85,.43),treeTint,firCol*.45);
 outgoingLight+=diffuseColor.rgb*vec3(.76,.52,.23)*lampOn*spill(p,vec3(-3.11,1.42,.67),vec3(.47,1.15,1.78));
 outgoingLight+=vec3(.012,.028,.046)*spill(p,vec3(1.73,2.65,-.6),vec3(.42,.64,.55));
 #elif defined(FINISH_BRICK)
 float jamb=smoothstep(.26,.47,abs(p.x-.624));
 float soot=smoothstep(.58,.92,p.y);
 outgoingLight*=1.17-.69*jamb-.63*soot;
 outgoingLight+=diffuseColor.rgb*bounce*vec3(.68,.36,.10);
 #elif defined(FINISH_MOCHI)
 // Mochi charms keep their true painted albedo and respond smoothly to the tree light wave & tint.
 float facing=abs(dot(normal,normalize(vViewPosition)));
 float rim=pow(1.-facing,1.8);
 float shimmer=.94+.06*sin(firTime*2.1+p.y*7.8+p.x*5.2);
 // Gentle room ambient fill keeps the charm softly readable even when tree lights are off.
 outgoingLight=outgoingLight*1.08+diffuseColor.rgb*vec3(.16,.14,.13);
 // Natural directional wrap illumination & rim sheen from the surrounding tree lights.
 outgoingLight+=diffuseColor.rgb*treeTint*(localFir*shimmer*(.28+.12*facing));
 outgoingLight+=treeTint*localFir*rim*.12;
 #elif defined(FINISH_NACRE)
 // True light-driven nacre: stable pearlescent base + directional tree-light reflections & specular glints.
 float facing=max(0.,dot(normal,normalize(vViewPosition)));
 vec3 nacreN=inverseTransformDirection(normal,viewMatrix);
 vec3 ray=reflect(-viewRay,nacreN);
 float rim=pow(1.-facing,2.4);
 vec3 film=.5+.5*cos(vec3(.5,2.6,4.7)+facing*10.+ray.x*2.2+ray.y);
 float keyLight=smoothstep(-.8,.95,dot(nacreN,normalize(vec3(-.41,.89,.55))));
 float treeWrap=smoothstep(-.55,.95,dot(nacreN,normalize(vec3(.18,.35,.92))));
 float stripes=sin(13.*nacreN.y+5.*sin(6.*nacreN.x-2.*nacreN.z));
 float silk=.5+.5*cos(32.*nacreN.z+11.*nacreN.x+2.5*stripes);
 vec3 roomAmbient=vec3(.24,.31,.48)+vec3(.30,.36,.42)*keyLight;
 // Preserve real Three.js lighting instead of swapping the base colour on toggle.
 outgoingLight=outgoingLight*vec3(.78,.82,.90)+diffuseColor.rgb*
  (.42*roomAmbient+(.085+.085*silk)*film);
 outgoingLight*=.74+.30*keyLight;
 outgoingLight+=rim*(.028+.11*film)*vec3(.78,.92,1.);
 // Soft wrap bounce & coloured rim reflection driven smoothly by the local tree-light wave.
 float twinkleMod=.94+.06*sin(firTime*2.3+p.y*8.5+p.x*5.7);
 outgoingLight+=diffuseColor.rgb*treeTint*(localFir*twinkleMod*(.09+.21*treeWrap));
 outgoingLight+=rim*treeTint*localFir*.24;
 float glint=max(0.,dot(ray,normalize(vec3(-.55,.65,.45))));
 float gleam=max(0.,dot(ray,normalize(vec3(.78,.45,.32))));
 outgoingLight+=(pow(glint,15.)*.46+pow(glint,200.)*1.25+pow(gleam,120.)*.68)*vec3(.91,.95,1.);
 // Reflected fairy-light bokeh glints across the glossy nacre shell.
 float bokeh=pow(max(0.,1.-abs(ray.y-.24*sin(5.*ray.x))),24.)*pow(.5+.5*cos(ray.x*17.),5.);
 vec3 bokehCol=mix(vec3(.38,.30,.20),treeTint*.52,firCol);
 outgoingLight+=bokeh*bokehCol*localFir*twinkleMod;
 #elif defined(FINISH_INLAY)
 outgoingLight=outgoingLight*.92+diffuseColor.rgb*vec3(.24,.29,.36)+diffuseColor.rgb*treeTint*localFir*.28;
 #elif defined(FINISH_OPAL_CORE)
 vec3 stardust=inverseTransformDirection(normal,viewMatrix);
 float river=stardust.y+.63*stardust.x+.075*sin(stardust.z*11.+stardust.x*4.);
 float haze=pow(.5+.5*cos(river*17.),8.);
 float streak=pow(.5+.5*cos(river*17.+.18*sin(stardust.x*52.)),98.);
 outgoingLight=outgoingLight*.48+diffuseColor.rgb*vec3(.42,.58,.82);
 outgoingLight+=diffuseColor.rgb*treeTint*localFir*.18;
 outgoingLight+=mix(vec3(.17,.045,.15),vec3(.024,.18,.28),.5+.5*stardust.x)*(haze+.65*streak)*(1.+.28*localFir);
 #elif defined(FINISH_BAUBLE)
 vec3 rv=reflect(-viewRay,inverseTransformDirection(normal,viewMatrix));
 float glass=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.48);
 outgoingLight+=vec3(.23,.083,.029)*glass;
 float dots=pow(max(0.,1.-abs(rv.y+.31*sin(6.*rv.x))),22.)*pow(.5+.5*cos(rv.x*16.),4.);
 outgoingLight+=mix(vec3(.64,.44,.22),treeTint*.68,firCol)*localFir*dots;
 #elif defined(FINISH_SLEIGH)
 // Crisp moonlit night-flight shading for the Blender-sculpted Santa, sleigh and reindeer.
 float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.1);
 outgoingLight=outgoingLight*.96+diffuseColor.rgb*vec3(.26,.28,.34);
 outgoingLight+=vec3(.10,.26,.32)*rim;
 #elif defined(FINISH_FLOOR) || defined(FINISH_TIMBER)
 // A broad varnish highlight along the reflected viewing direction.
 vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
 vec3 reflection=reflect(-viewRay,nWorld);
 vec3 vFire=vec3(.625,.43,-.04)-p;
 float gloss=pow(max(0.,dot(reflection,normalize(vFire))),12.);
 float fresnel=pow(1.-clamp(dot(viewRay,nWorld),0.,1.),3.);
 outgoingLight+=hearth*gloss*(.11+.4*fresnel)*vec3(1.,.53,.18)/(1.+dot(vFire,vFire));
 outgoingLight+=diffuseColor.rgb*bounce*vec3(.23,.133,.044);
 #ifdef FINISH_FLOOR
 float centre=exp(-pow(abs(p.x-.632)*4.,2.)-pow(abs(p.z-.22)*1.62,2.));
 outgoingLight+=vec3(.31,.158,.057)*centre*hearth*(.42+.58*max(0.,nWorld.y));
 #endif
 #ifdef FINISH_TIMBER
 float shelf=spill(p,vec3(-2.4,1.68,.02),vec3(.71,1.58,.62));
 outgoingLight*=1.-.08*shelf;
 #endif
 #elif defined(FINISH_VELVET) || defined(FINISH_LINEN)
 float rim=1.-abs(dot(normal,normalize(vViewPosition)));
 float weave=(sin((p.x+p.y)*2340.)*sin((p.y+p.z)*2100.));
 float closeUp=1.-smoothstep(.75,2.65,length(cameraPosition*.001-p));
 outgoingLight*=1.+weave*closeUp*.13;
 outgoingLight+=diffuseColor.rgb*vec3(.19,.115,.092)*rim*rim;
 #elif defined(FINISH_BRASS)
 vec3 ref=reflect(-viewRay,inverseTransformDirection(normal,viewMatrix));
 float band=pow(max(0.,1.-abs(ref.y-.27)),8.);
 outgoingLight+=vec3(.22,.135,.061)*band*(.58+.42*side)+vec3(.077,.049,.022)*max(0.,ref.y);
 #elif defined(FINISH_LACQUER)
 // Satin enamel picks up the cool window along its rim and the hearth on the shoulder.
 vec3 lN=inverseTransformDirection(normal,viewMatrix);
 vec3 lRef=reflect(-viewRay,lN);
 float lFres=pow(1.-max(0.,dot(viewRay,lN)),3.0);
 float lKey=pow(max(0.,dot(lRef,normalize(vec3(-.38,.82,.42)))),36.);
 float lWarm=pow(max(0.,dot(lRef,normalize(vec3(.25,.52,.82)))),18.);
 outgoingLight=outgoingLight*1.04+diffuseColor.rgb*vec3(.14,.16,.28);
 outgoingLight+=vec3(.12,.17,.27)*lFres*.44+vec3(.26,.22,.14)*lKey*.5+vec3(.20,.14,.07)*lWarm*hearth*.35;
 #elif defined(FINISH_TIN_GOLD)
 // A narrow window reflection moves across the key, the clasp and the rolled tin edges.
 vec3 metalN=inverseTransformDirection(normal,viewMatrix);
 vec3 reflected=reflect(-viewRay,metalN);
 float horizon=smoothstep(-.36,.52,reflected.y);
 float strip=pow(max(0.,1.-abs(reflected.y-.38)),14.);
 float lightBar=pow(max(0.,1.-abs(reflected.x+.51)),17.);
 float rim=pow(1.-max(0.,dot(metalN,viewRay)),3.);
 outgoingLight=outgoingLight*(.70+.31*horizon)+diffuseColor.rgb*(.056+.19*horizon);
 outgoingLight+=vec3(.56,.39,.18)*strip+vec3(.49,.36,.21)*lightBar*(.33+.67*horizon);
 outgoingLight+=vec3(.42,.31,.18)*rim+vec3(.087,.047,.02)*max(0.,-reflected.y);
 #elif defined(FINISH_CHAMPAGNE)
 // Brushed champagne-gold tinplate: soft pale gold anisotropic sheen without harsh orange brass saturation.
 vec3 cN=inverseTransformDirection(normal,viewMatrix);
 vec3 cRef=reflect(-viewRay,cN);
 float cBand=pow(max(0.,1.-abs(cRef.y-.24)),6.5);
 float cGlint=pow(max(0.,dot(cRef,normalize(vec3(-.35,.80,.48)))),44.);
 outgoingLight=outgoingLight*.96+diffuseColor.rgb*vec3(.16,.14,.10);
 outgoingLight+=vec3(.24,.20,.12)*cBand*(.62+.38*side)+vec3(.34,.29,.19)*cGlint*.72+vec3(.09,.075,.045)*max(0.,cRef.y);
 #endif
 // Smooth shoulder on coloured highlights, preserving the hue of the light.
 float peak=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
 if(peak>.62)outgoingLight*=(.62+.38*(1.-exp(-2.63*(peak-.62))))/peak;
 gl_FragColor = vec4( outgoingLight, diffuseColor.a );
`


function wrappingPaper({surface,cream}){
 const cache=new Map()
 return (col,i)=>{
 if(i%3===0&&col!==cream)return col
 if(cache.has(col))return cache.get(col)
 const m=surface(384,384,(c,w,h)=>{
 c.fillStyle='#'+col.toString(16).padStart(6,'0');c.fillRect(0,0,w,h)
 if(col===cream){
 c.fillStyle='#a44e2a48'
 for(let x=10;x<w;x+=24){c.fillRect(x,0,1,h);c.fillRect(x+4,0,2,h)}
 for(let j=0;j<6;j++)for(let k=0;k<5;k++){
 const x=24+k*96+48*(j%2),y=32+j*64
 c.save();c.translate(x,y);c.rotate(-.48);c.fillStyle='#4d3d1dba'
 for(let s of [-1,1]){c.beginPath();c.ellipse(s*4,-3,7,3,s*.58,0,tau);c.fill()}
 disk(c,0,2,3.5,'#91261bc7');c.restore()
 }
 }else{
 c.lineWidth=1.65;c.strokeStyle='#ecc57646'
 for(let j=-8;j<10;j++)for(let sign of [-1,1]){
 c.beginPath();c.moveTo(0,j*48);c.lineTo(w,j*48+sign*w);c.stroke()
 }
 for(let j=0;j<8;j++)for(let k=0;k<8;k++)disk(c,k*48+24,j*48+24,2,'#ffdb9184')
 }
 })
 m.userData.finish='LINEN';m.bumpMap=m.map;m.bumpScale=.45
 cache.set(col,m);return m
 }
}

