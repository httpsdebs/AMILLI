import * as T from 'three'

// Every row of the blade follows the local tangent, preserving arc length as it unfurls.
function grain(){
 const tex=document.createElement('canvas');tex.width=tex.height=512
 const c=tex.getContext('2d'),g=c.createLinearGradient(0,512,0,0)
 ;['#73762e','#d9c77b','#e6d6b6','#f8edd9','#e7d9ba'].forEach((s,i)=>g.addColorStop([0,.19,.4,.8,1][i],s))
 c.fillStyle=g;c.fillRect(0,0,512,512)
 let seed=1712
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<430;i++){
  const x=rng()*512
  c.beginPath();c.moveTo(x,512)
  c.bezierCurveTo(x-3,390,x+9,200,x+5,0)
  c.strokeStyle=i%3?'rgba(255,250,217,.15)':'rgba(115,79,39,.12)'
  c.lineWidth=rng()*2;c.stroke()
 }
 for(let i=-18;i<=18;i++){
  const x=256+i*14
  c.beginPath();c.moveTo(256+i*10,512);c.quadraticCurveTo(x,360,x,15)
  c.lineWidth=i===0?8:1.7;c.strokeStyle='rgba(111,88,37,.2)';c.stroke()
 }
 for(let i=0;i<130;i++){
  c.fillStyle='rgba(131,70,27,'+rng()*.3+')'
  c.fillRect(256+(rng()-.5)*290,390+rng()*95,1+rng()*2,2+rng()*5)
 }
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace
 return map
}
export function lily(){
 const group=new T.Group(),parts=[],pi=Math.PI,map=grain()
 const material=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.015,side:T.DoubleSide,roughness:.77})
 const stem=new T.MeshStandardMaterial({color:0x586329,roughness:.82})
 function tube(points,r,color,parent=group){
  const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),36,r,10),new T.MeshStandardMaterial({color}))
  parent.add(m);return m
 }
 tube([[0,0,0],[.05,-.68,0],[.21,-1.6,-.18],[.02,-3.2,-.5],[-.34,-6,-.7]],.055,0x616831)
 for(const side of [-1,1]){
  const leaf=new T.PlaneGeometry(1,1,12,32),v=leaf.attributes.position
  for(let r=0;r<=32;r++)for(let j=0;j<=12;j++){
   const f=r/32,x=j/6-1,w=.185*Math.sin(pi*f)
   v.setXYZ(r*13+j,.19+side*1.64*f,-1.55+1.25*Math.sin(f*1.9)+.11*side+Math.abs(x)*w*.5,-.17+x*w-f*.55)
  }
  leaf.computeVertexNormals();stem.side=T.DoubleSide;group.add(new T.Mesh(leaf,stem))
 }
 const core=new T.Group();group.add(core)
 tube([[0,0,0],[-.05,.7,.015],[.04,1.36,.08]],.024,0xa5a351,core)
 for(let j=0;j<3;j++){
  const stigma=new T.Mesh(new T.SphereGeometry(.048,12,10),stem)
  stigma.position.set(.04+.033*Math.sin(j*2.094),1.36,.08+.033*Math.cos(j*2.094));core.add(stigma)
 }
 const pollen=new T.MeshStandardMaterial({color:0xb76016,roughness:1})
 for(let i=0;i<6;i++){
  const geo=new T.PlaneGeometry(1,1,32,60),m=new T.Mesh(geo,material)
  const phi=i*pi/3+.065*Math.sin(i*14)
  m.rotation.y=phi;group.add(m)
  const stalk=new T.Group();core.add(stalk)
  const tip=1.01+.065*Math.sin(i*5)+.085*(i%2)
  tube([[0,0,0],[.02,.62,.16],[.01,tip,.45]],.013,0xe6d5a0,stalk)
  const anther=tube([[-.14,tip-.022,.47],[0,tip,.45],[.127,tip+.024,.48]],.036,0x944813,stalk)
  const dust=new T.InstancedMesh(new T.SphereGeometry(.009,5,4),pollen,64)
  const mat=new T.Matrix4()
  for(let n=0;n<64;n++){
   const x=n/64-.5,a=n*2.4
   dust.setMatrixAt(n,mat.makeTranslation(x*.26,tip+x*.048+.035*Math.sin(a),.45+x*x*.1+.035*Math.cos(a)))
  }
  anther.add(dust)
  parts.push(p=>{
   const t=T.MathUtils.smootherstep(p,i%2*.105+i*.017,.84+i*.031)
   stalk.rotation.set(.11*t+Math.sin(i)*.06,phi+.45,.07*Math.cos(i),'YXZ')
   const v=geo.attributes.position
   let y=0,z=.035
   for(let j=0;j<=60;j++){
    const f=j/60,d=Math.sin(pi*f),wave=Math.sin(19*f+i)
    const a=.62*Math.cos(pi*f)+t*(.46+1.45*f+1.13*f**4+.16*Math.sin(i*4))+.045*wave*t
    if(j){const ds=(2.42+.125*Math.cos(i*7))/60;y+=ds*Math.cos(a);z+=ds*Math.sin(a)}
    for(let k=0;k<=32;k++){
     const u=k/16-1,w=Math.pow(Math.max(0,d),.69)*(.34+t*(i%2?.23:.36))*(.84+.36*f)
     const fold=-u*u*w*(.46+.1*wave)+.036*Math.cos(u*7)*d+.022*u**4*wave*d+.1*u*t*d*Math.sin(i+4*f)
     v.setXYZ(j*33+k,u*w+.105*d*Math.sin(i+f*2),y-fold*Math.sin(a),z+fold*Math.cos(a))
    }
   }
   v.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
  })
 }
 let last=-1
 return {group,update(p){
  if(last===p)return
  last=p;parts.forEach(fn=>fn(p))
  core.scale.setScalar(.42+.58*T.MathUtils.smoothstep(p,.16,.8))
  group.rotation.set(.19+.75*p,.23*p,.6-.47*p+.045*Math.sin(p*7))
  group.position.set((innerWidth>innerHeight?1.96:.66)*(1-p),-.78+.86*p,0)
 }}
}
