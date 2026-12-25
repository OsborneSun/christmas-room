function mountScarf({T,S,mesh,texture}){
 const parent=S.getObjectByName('prize-5')
 for(const slot of [...parent.children])if(slot.isGroup)parent.remove(slot)
 // A tiny jacquard pattern made of stitches only. No product artwork is embedded.
 function wool(collar){
  const {map}=texture(256,864,(c,w,h)=>{
   const cream='#fff9ed',blue='#8cb9f5'
   c.translate(0,h);c.scale(1,-1)
   c.fillStyle=blue;c.fillRect(0,0,w,h)
   const band=(lo,hi,color=cream)=>{
    c.fillStyle=color;c.fillRect(0,h*lo,w,h*(hi-lo))
   }
   function stitches(y,n){
    c.fillStyle=cream
    for(let i=0;i<n;i++)c.fillRect(w*(i+.28)/n,y*h,w*.44/n,h*.022)
   }
   if(collar){
    band(0,.24);band(.76,1);band(.54,.62)
    stitches(.473,7)
   }else{
    band(.19,.38);band(.63,.68);band(.88,1)
    stitches(.555,10);stitches(.805,10)
    for(let i=0;i<14;i++){
     c.fillStyle='#98836552';c.fillRect(w*i/14,.88*h,3,.12*h)
     c.fillStyle='#ffffffaa';c.fillRect(w*i/14+5,.88*h,3,.12*h)
    }
   }
   c.lineWidth=2.2;c.lineCap='round'
   for(let y=0;y<h;y+=11)for(let x=0;x<w;x+=9){
    c.strokeStyle='#413c7121';c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y+8);c.stroke()
    c.strokeStyle='#ffffff38';c.beginPath();c.moveTo(x+8,y);c.lineTo(x+4,y+8);c.stroke()
   }
  })
  // The linen shader needs the per-fragment normal supplied by Phong.
  const m=new T.MeshPhongMaterial({map,emissiveMap:map,side:T.DoubleSide,specular:0x090909,shininess:6})
  m.emissive.setRGB(.32,.46,.69)
  m.userData.finish='LINEN'
  return m
 }
 const hanging=wool(false),wrap=wool(true)
 for(const row of scarfMesh){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(asBytes(row.xyz).buffer),v=>v/128),3))
  g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(new Uint16Array(asBytes(row.uv).buffer),v=>v/65535),2))
  g.setIndex(new T.BufferAttribute(new Uint16Array(asBytes(row.idx).buffer),1))
  g.computeVertexNormals()
  const obj=mesh(parent,g,row.name==='翻折领圈'?wrap:hanging)
  obj.name=row.name;obj.userData.blender=true;obj.castShadow=true
 }
}
