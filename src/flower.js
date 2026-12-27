import * as T from 'three'

// Every row of the blade follows the local tangent, preserving arc length as it unfurls.
function grain(){
 const tex=document.createElement('canvas');tex.width=tex.height=512
 const c=tex.getContext('2d'),g=c.createLinearGradient(0,512,0,0)
 ;['#607222','#d4c569','#e8d69d','#fff2d7','#f5e6c2'].forEach((s,i)=>g.addColorStop([0,.12,.27,.72,1][i],s))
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
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.flipY=false
 return map
}
export function lily(photo){
 const group=new T.Group(),parts=[],pi=Math.PI,map=grain()
 const material=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.015,side:T.DoubleSide,roughness:.77})
 // Project the approved photograph onto the *rest pose* once. Its UVs stay
 // attached to each of the six tepals as they separate and curl. Lighting
 // progressively takes over on the newly visible inner faces.
 const texture=photo ? new T.Texture(photo) : null
 const influence={value:1}
 if(texture){
  texture.colorSpace=T.SRGBColorSpace
  texture.needsUpdate=true
  material.onBeforeCompile=shader=>{
   shader.uniforms.budPhoto={value:texture}
   shader.uniforms.photoWeight=influence
   shader.vertexShader='attribute vec2 budUV; varying vec2 petalUV;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>', '#include <begin_vertex>\n petalUV=budUV;')
   shader.fragmentShader='uniform sampler2D budPhoto; uniform float photoWeight; varying vec2 petalUV;\n'+shader.fragmentShader.replace(
    '#include <tonemapping_fragment>', `#include <tonemapping_fragment>
     vec3 ivory = texture2D(budPhoto, petalUV).rgb;
     float light = dot(gl_FragColor.rgb, vec3(.2126,.7152,.0722));
     vec3 relief = ivory * (.82 + .32 * light);
     gl_FragColor.rgb = mix(gl_FragColor.rgb, relief, photoWeight);`)
  }
 }
 const stem=new T.MeshStandardMaterial({color:0x384c24,roughness:.82})
 function tube(points,r,color,parent=group){
  const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),36,r,10),new T.MeshStandardMaterial({color}))
  parent.add(m);return m
 }
 // The stem stays in the garden's plane while the corolla turns to the light.
 const branch=new T.Group();group.add(branch)
 const joint=[.54,-.9,-.06]
 tube([[0,.05,0],[.15,-.26,0],[.32,-.55,-.04],joint,[.72,-1.53,-.23],[.85,-2.5,-.29],[1.12,-8.7,-.42]],.067,0x454c21,branch)
 const blades=[
  [joint,[.41,-.46,.16],[.10,-.21,.27],[-.48,-.3,.34],[-1.26,-.75,.32],[-1.94,-1.43,.17]],
  [joint,[.56,-.34,-.14],[.69,.20,-.29],[1.03,.62,-.39],[1.34,.74,-.47]],
  [[.72,-1.53,-.23],[.22,-1.20,-.27],[-.74,-.82,-.39],[-1.48,-.70,-.44],[-2.3,-.83,-.55]]
 ]
 for(const [index,points] of blades.entries()){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const leaf=new T.PlaneGeometry(1,1,16,44),v=leaf.attributes.position
  const colors=[]
  for(let r=0;r<=44;r++){
   const f=r/44,center=path.getPoint(f),axis=path.getTangent(f)
   const normal=new T.Vector3(-axis.y,axis.x,0).normalize()
   for(let j=0;j<=16;j++){
    const x=j/8-1,w=(index===1?.198:.19)*Math.sin(pi*f)**.8
    const point=center.clone().addScaledVector(normal,w*x*(.48+.32*Math.sin(f*5+index)))
    point.z+=w*(x*.75+.39*Math.abs(x)-.12*Math.cos(x*pi))
    v.setXYZ(r*17+j,point.x,point.y,point.z)
    const shade=(j===8?1.48:.89+.09*Math.cos(j*3))*(.65+.5*f)
    colors.push(.068*shade,.087*shade,.035*shade)
   }
  }
  leaf.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  leaf.computeVertexNormals()
  const blade=new T.Mesh(leaf,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.76}))
  branch.add(blade)
  if(index===0){
   // Pivot at the node as the corolla leans forward. The blade remains
   // connected to the stem and passes behind the unfurling lower petal.
   leaf.translate(-joint[0],-joint[1],-joint[2])
   blade.position.set(...joint)
   parts.push(p=>{
    const turn=T.MathUtils.smootherstep(p,.02,.78)
    blade.rotation.set(0,-1.03*turn,.78*turn,'YZX')
   })
  }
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
  const budUV=new T.Float32BufferAttribute(new Float32Array(33*61*2),2)
  geo.setAttribute('budUV',budUV)
  // Map the closed cross-section to the measured midrib. Stay just inside
  // the photographic contour to avoid sampling the wall at the edges.
  let calibrated=false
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
    const a=(.405+.215*t)*Math.cos(pi*f)+t*(.49+1.46*f+1.56*f**5+.16*Math.sin(i*4))+.045*wave*t
    if(j){const ds=(2.42+(.055+.07*t)*Math.cos(i*7))/60;y+=ds*Math.cos(a);z+=ds*Math.sin(a)}
    for(let k=0;k<=32;k++){
     const u=k/16-1,w=Math.pow(Math.max(0,d),.69)*(.315+t*(i%2?.32:.46))*(.84+.36*f)
     const fold=-u*u*w*(.36+.08*wave-.19*t)+.019*Math.cos(u*7)*d+.022*u**4*wave*d+.1*u*t*d*Math.sin(i+4*f)
     v.setXYZ(j*33+k,u*w+(.03+.075*t)*d*Math.sin(i+f*2),y-fold*Math.sin(a),z+fold*Math.cos(a))
     if(!calibrated){
      const q=j*33+k
      const lateral=v.getX(q)*Math.cos(phi)+v.getZ(q)*Math.sin(phi)
      const radius=6+77*Math.pow(d,.85)
      const side=T.MathUtils.clamp(lateral*244,-radius,radius)
      budUV.setXY(q,(1230-407*f+.8*side)/1536,1-(695-544*f-.6*side)/1024)
     }
    }
   }
   calibrated=true
   v.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
  })
 }
 parts.forEach(fn=>fn(0))
 let last=-1
 return {group,dispose(){texture?.dispose()},update(p){
  if(last===p)return
  influence.value=.98-.72*T.MathUtils.smoothstep(p,.015,.93)
  last=p;parts.forEach(fn=>fn(p))
  // Stamens are gathered inside the bud until the outer whorl separates.
  const rise=T.MathUtils.smoothstep(p,.12,.81)
  const spread=T.MathUtils.smoothstep(p,.19,.8)
  core.scale.set(.09+.91*spread,.45+.55*rise,.09+.91*spread)
  group.rotation.set(.025+.9*p,.23*p,.642-.56*p+.024*Math.sin(p*7))
  branch.quaternion.copy(group.quaternion).invert()
  group.position.set((innerWidth>innerHeight?1.96:.66)*(1-p),-.78+.86*p,0)
 }}
}
