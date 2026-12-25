// Lightweight depth-buffered rasterizer for browsers that disallow WebGL.
// The fallback uses the same scene, camera, UVs, controls and raycaster.
function software3D(T){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})
 const view=new T.Matrix4(),mvp=new T.Matrix4(),normal=new T.Matrix3(),frustum=new T.Frustum()
 const color=new T.Color(),data=new WeakMap(),lod=new WeakMap(),small=new T.SphereGeometry(1,7,5)
 let W,H,pixels,zbuf,rgba,scale=1,clock=0,screen=new Float32Array(0)
 function setSize(w,h){
 const k=Math.min(1,scale,Math.sqrt(530000/(w*h)))
 W=canvas.width=Math.round(w*k);H=canvas.height=Math.round(h*k)
 pixels=ctx.createImageData(W,H);rgba=pixels.data;zbuf=new Float32Array(W*H)
 }
 function sample(t){
 if(!t?.image?.width)return null
 let row=data.get(t)
 if(row?.version===t.version)return row
 let im=t.image,w=im.width,h=im.height
 const raw=im.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h)
 row={w,h,bytes:raw.data,version:t.version,x:t.repeat.x,y:t.repeat.y}
 data.set(t,row);return row
 }
 function simplify(g){
 let p=g.parameters
 if(g.type==='SphereGeometry'&&p.radius===1&&g.attributes.position.count!==143)return small
 if(g.type==='CylinderGeometry'&&p.radialSegments>12&&!p.openEnded){
 if(!lod.has(g))lod.set(g,new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,10))
 return lod.get(g)
 }
 return g
 }
 function transform(pos,m,uv){
 const v=pos.array,tc=uv?.array
 if(screen.length<pos.count*5+20)screen=new Float32Array(pos.count*5+20)
 for(let i=0,j=0,k=0;i<v.length;i+=3,j+=5,k+=2){
 let x=v[i],y=v[i+1],z=v[i+2],dist=m[3]*x+m[7]*y+m[11]*z+m[15],q=1/(dist||.000001)
 screen[j]=(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*q)*W*.5
 screen[j+1]=(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*q)*H*.5
 screen[j+2]=q
 if(tc){screen[j+3]=tc[k]*q;screen[j+4]=(1-tc[k+1])*q}
 }
 }
 function triangle(i,j,k,r,g,b,opacity,map,two){
 const a=screen,x=a[i],y=a[i+1],u=a[j],v=a[j+1],s=a[k],t=a[k+1]
 const dx=u-x,dy=v-y,ex=s-x,ey=t-y,area=dx*ey-dy*ex
 if((!two&&area>0)||Math.abs(area)<.21)return
 const l=Math.max(0,Math.ceil(Math.min(x,u,s))),h=Math.min(W-1,Math.floor(Math.max(x,u,s))),top=Math.max(0,Math.ceil(Math.min(y,v,t))),bot=Math.min(H-1,Math.floor(Math.max(y,v,t)))
 if(l>h||top>bot)return
 const qa=a[i+2],qb=a[j+2],qc=a[k+2],fx=ey/area,fy=-ex/area,gx=-dy/area,gy=dx/area
 if(Math.min(qa,qb,qc)>.114)return
 for(let Y=top;Y<=bot;Y++){
 let f=fx*(l-x)+fy*(Y-y),g1=gx*(l-x)+gy*(Y-y)
 for(let X=l,idx=Y*W+l;X<=h;X++,idx++,f+=fx,g1+=gx){
 let a1=1-f-g1
 if(f<-.00001||g1<-.00001||a1<-.00001)continue
 let z=a1*qa+f*qb+g1*qc
 if(z<zbuf[idx])continue
 let R=r,G=g,B=b,A=opacity
 if(map){
 let U=(a1*a[i+3]+f*a[j+3]+g1*a[k+3])*map.x/z
 let V=(a1*a[i+4]+f*a[j+4]+g1*a[k+4])*map.y/z
 let ix=((Math.floor((V-Math.floor(V))*map.h)*map.w)+Math.floor((U-Math.floor(U))*map.w))*4
 R*=map.bytes[ix]/255;G*=map.bytes[ix+1]/255;B*=map.bytes[ix+2]/255;A*=map.bytes[ix+3]/255
 }
 let off=idx*4
 if(A>.96){zbuf[idx]=z;rgba[off]=R;rgba[off+1]=G;rgba[off+2]=B}
 else if(A>.03){rgba[off]=R*A+rgba[off]*(1-A);rgba[off+1]=G*A+rgba[off+1]*(1-A);rgba[off+2]=B*A+rgba[off+2]*(1-A)}
 }
 }
 }
 // Clip faces that cross the near plane before perspective division.
 function clip(i,j,k,r,g,b,opacity,map,two){
 const base=screen.length-20
 let end=base,p=k
 for(let q of [i,j,k]){
 const d=1/screen[p+2],e=1/screen[q+2]
 if((d<9)!==(e<9)){
 let u=(9-d)/(e-d)
 for(let m=0;m<5;m++)screen[end+m]=(screen[p+m]*d*(1-u)+screen[q+m]*e*u)/9
 end+=5
 }
 if(e>=9){for(let m=0;m<5;m++)screen[end+m]=screen[q+m];end+=5}
 p=q
 }
 for(let h=base+10;h<end;h+=5)triangle(base,h-5,h,r,g,b,opacity,map,two)
 }
 function solid(o){
 const mat=o.material,geo=mat.isShaderMaterial?o.geometry:simplify(o.geometry)
 const {position:pos,normal:n,uv,color:col}=geo.attributes
 let map=sample(mat.map),indices=geo.index?.array,len=indices?.length||pos.count
 const stride=col&&!geo.userData.plush&&len>50000?21:3
 if(mat.isShaderMaterial)color.setHex(mat.uniforms.on?(C.aurora?0x15517c:0x102349):0xffac28)
 else color.copy(mat.color).convertLinearToSRGB()
 let R=color.r*255,G=color.g*245,B=color.b*232
 let v=normal.getNormalMatrix(o.matrixWorld).elements
 const two=mat.side===T.DoubleSide
 transform(pos,mvp.multiplyMatrices(view,o.matrixWorld).elements,uv)
 for(let i=0;i<len-2;i+=stride){
 let a=indices?indices[i]:i,b=indices?indices[i+1]:i+1,c=indices?indices[i+2]:i+2
 let f=1
 if(!mat.isMeshBasicMaterial&&!mat.isShaderMaterial&&n){
 let x=n.getX(a),y=n.getY(a),z=n.getZ(a)
 let dx=v[0]*x+v[3]*y+v[6]*z,dy=v[1]*x+v[4]*y+v[7]*z,dz=v[2]*x+v[5]*y+v[8]*z
 f=.54+.5*Math.max(0,(.68*dy-.33*dx+.63*dz)/Math.sqrt(dx*dx+dy*dy+dz*dz+.000000000001))
 }
 let r=R,g=G,bl=B
 if(col){r*=Math.sqrt(col.getX(a));g*=Math.sqrt(col.getY(a));bl*=Math.sqrt(col.getZ(a))}
 const za=screen[a*5+2],zb=screen[b*5+2],zc=screen[c*5+2]
 if(za<=0||zb<=0||zc<=0||za>.11111||zb>.11111||zc>.11111){
 if(za>0&&za<.11111||zb>0&&zb<.11111||zc>0&&zc<.11111)clip(a*5,b*5,c*5,r*f,g*f,bl*f,mat.opacity,map,two)
 }else triangle(a*5,b*5,c*5,r*f,g*f,bl*f,mat.opacity,map,two)
 }
 }
 function particles(o){
 const geo=o.geometry,pos=geo.attributes.position,m=o.material
 if(m.uniforms&&!C.lights&&!m.uniforms.uDream?.value)return
 const pink=m.uniforms?.uDream?.value||0
 transform(pos,mvp.multiplyMatrices(view,o.matrixWorld).elements)
 let c=m.color
 for(let j=0;j<pos.count;j++){
 const k=j*5,x=screen[k]|0,y=screen[k+1]|0,z=screen[k+2]
 if(x<1||y<1||x>=W-1||y>=H-1||z<=0||z>.105||m.depthTest!==false&&z<zbuf[y*W+x])continue
 const rad=m.uniforms?Math.round(.62+.61*Math.cos(j+clock*2)):0
 for(let yy=Math.max(0,y-rad);yy<=Math.min(H-1,y+rad);yy++)for(let xx=Math.max(0,x-rad);xx<=Math.min(W-1,x+rad);xx++){
 if((yy-y)**2+(xx-x)**2>rad*rad)continue;let idx=(yy*W+xx)*4
 rgba[idx]=c?255*c.r:255;rgba[idx+1]=c?255*c.g:pink>.5?112:C.color?110+(j*73)%139:232;rgba[idx+2]=c?255*c.b:pink>.5?195:C.color?(j*67)%256:156
 }
 }
 }
 function render(scene,eye){
 clock=time();scene.updateMatrixWorld();eye.updateMatrixWorld()
 view.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
 frustum.setFromProjectionMatrix(view)
 new Uint32Array(rgba.buffer).fill(0xff0b0a11);zbuf.fill(0)
 let later=[],points=[]
 scene.traverseVisible(o=>{
 if(!o.layers.test(eye.layers)||!o.isMesh&&!o.isPoints&&!o.isLineSegments)return
 if(o.frustumCulled&&!frustum.intersectsObject(o))return
 if(!o.isMesh)points.push(o)
 else if(o.material.transparent)later.push(o)
 else solid(o)
 })
 later.forEach(solid)
 let night=scene.userData.night||0
 if(night>0){
 for(let i=0;i<rgba.length;i+=4){rgba[i]=rgba[i]*(1-night)+15*night;rgba[i+1]*=1-night;rgba[i+2]=rgba[i+2]*(1-night)+23*night}
 }
 for(let o of points)if(night<.5||o.renderOrder>500)particles(o)
 ctx.putImageData(pixels,0,0)
 }
 return {software:true,domElement:canvas,shadowMap:{},setPixelRatio:q=>scale=q,setSize,render}
}
