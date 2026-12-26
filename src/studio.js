import {surface} from './optics'
import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {lily} from './flower'
export function studio(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:false}),scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,50)
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.85
 renderer.transmissionResolutionScale=.72;const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pm.fromScene(room,.03)
 scene.environment=env.texture;room.dispose();pm.dispose()
 const light=new T.DirectionalLight(0xffebbd,3),flower=lily(),body=new T.Group()
 scene.environmentIntensity=.51;scene.add(light,body,flower.group)
 const rim=new T.DirectionalLight(0xffdf9b,2.3),fill=new T.DirectionalLight(0xc9e5ff,.58)
 rim.position.set(3,2,-4);fill.position.set(-1,1,4);scene.add(rim,fill)
 const balance=surface()
 function mat(opt){return new T.MeshPhysicalMaterial(opt)}
 function mesh(geo,material,parent=body){let m=new T.Mesh(geo,material);parent.add(m);return m}
 
 // The lit cyclorama is part of the transmission pass. Fade its perimeter into the page.
 const bg=mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 depthWrite:false,uniforms:{tone:{value:new T.Color()},baseRadius:{value:.24},az:{value:0},floorY:{value:.16}},
 vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,.999,1.);}',
 fragmentShader:`varying vec2 coord;uniform vec3 tone;uniform float floorY,az,baseRadius;
 void main(){
 vec2 p=coord-vec2(.55,.56);
 float beam=exp(-8.*abs(p.x-p.y*.58+.16));
 float l=.08+.54*exp(-6.*dot(p,p))+.36*beam;
 float panel=smoothstep(.26,.29,abs(p.x-.06*sin(az)))*(1.-smoothstep(.29,.37,abs(p.x-.06*sin(az))));
 float floorLight=exp(-16.*abs(coord.y-floorY));
 float shadow=exp(-length((coord-vec2(.5,floorY))*vec2(7.,44.)));
 vec2 q=coord-vec2(.5,floorY);
 float arc=abs(length(vec2(q.x-.13*sin(az),q.y*5.))-baseRadius);
 float caustic=exp(-65.*arc)*(1.-smoothstep(-.02,.02,q.y));
 vec3 c=(tone*l+vec3(.09,.063,.028)*floorLight+vec3(.34,.21,.07)*caustic*smoothstep(-.2,.22,q.x*sin(az+1.))+tone*panel*.24)*(1.-shadow);
 c*=1.-.83*exp(-dot(q*vec2(4.,92.),q*vec2(4.,92.)));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
 }),scene)
 bg.frustumCulled=false;bg.renderOrder=-10
 const gold=mat({color:0xe2b566,roughness:.27,metalness:1}),glass=mat({transmission:.96,ior:1.51,roughness:.09,thickness:.32,clearcoat:1,side:T.DoubleSide}),juice=mat({transmission:.92,ior:1.36,roughness:.08,thickness:1.6,attenuationDistance:1})
 function spin(points,material,parent){return mesh(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),96),material,parent)}
 const jar=spin([[0,-1.32],[.87,-1.32],[.95,-1.31],[.99,-1.27],[1,-1.21],[1,.62],[.99,.72],[.96,.77],[.9,.81],[.78,.83],[.32,.87],[.26,.91],[.24,1.07],[.16,1.07],[.16,.85],[.27,.78],[.8,.73],[.89,.69],[.92,.6],[.92,-1.02],[.86,-1.1],[0,-1.1]],glass)
 const liquid=spin([[0,-1.09],[.84,-1.09],[.91,-1.02],[.91,.342],[.9,.337],[.88,.325],[.62,.325],[.31,.325],[0,.325]],juice),original=liquid.geometry.attributes.position.array.slice()
 function cyl(r,h,y,material,parent){const m=mesh(new T.CylinderGeometry(r,r,h,80),material,parent);m.position.y=y;return m}
 const ring=cyl(.293,.19,1.02,gold),valve=cyl(.174,.29,1.32,gold),hole=cyl(.045,.015,0,mat({color:0x15110a}),valve)
 hole.rotation.x=Math.PI/2;hole.position.z=.174
 cyl(.069,.42,1.16,gold);cyl(.018,1.95,-.05,mat({transparent:true,opacity:.44}))
 const cap=spin([[.32,0],[.45,0],[.47,.02],[.47,.065],[.46,.075],[.47,.084],[.47,.66],[.46,.69],[.42,.7],[0,.7]],gold.clone())
 for(const h of [-1.27,-1.21,.76]){
  const fillet=mesh(new T.TorusGeometry(h===.76?.956:.975,.012,10,96),glass)
  fillet.rotation.x=Math.PI/2;fillet.position.y=h
 }
 for(const h of [.04,.644]){
  const lip=mesh(new T.TorusGeometry(.467,.009,8,96),gold,cap)
  lip.rotation.x=Math.PI/2;lip.position.y=h
 }
 const nozzle=cyl(.062,.019,0,gold,valve)
 nozzle.rotation.x=Math.PI/2;nozzle.position.z=.173;hole.position.z=.176
 const lip=mesh(new T.TorusGeometry(.047,.009,12,48),gold,valve);lip.position.z=.185
 const label=document.createElement('canvas');label.width=1024;label.height=768
 const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace
 const logo=new Image()
 let identity
 logo.onload=()=>{if(identity)variant(...identity)}
 logo.src=import.meta.env.BASE_URL+'wordmark.svg'
 const paper=mesh(new T.CylinderGeometry(1.006,1.006,.9,80,1,true,-.78,1.56),new T.MeshStandardMaterial({map,roughness:.89,emissive:0x392715}));paper.position.y=-.27
 function variant(i,title){
 identity=[i,title]
 bg.material.uniforms.tone.value.set([0x706740,0x692337,0x748581,0x644329,0xba7331][i])
 const c=label.getContext('2d');c.fillStyle='#f1e7d1';c.fillRect(0,0,1024,768);c.strokeStyle='#bb9554';c.lineWidth=5;c.strokeRect(20,20,984,728)
 for(let j=0;j<18000;j++){c.fillStyle=j%2?'#753b1012':'#ffffff50';c.fillRect(j*179%1024,(j*41+Math.floor(j/1024)*7)%768,1,2)}
 c.lineWidth=1;c.strokeRect(32,32,960,704)
 c.textAlign='center';c.fillStyle='#120a05'
 for(const [s,y,size] of [['A',130,86],['M',150,64],['A M I L L I',300,124],[title,505,86],['E A U   D E   P A R F U M',657,42]]){c.font="bold "+size+'px "Cormorant Garamond",serif';if(y===300&&logo.naturalWidth)c.drawImage(logo,189,199,646,136);else c.fillText(s,512,y)}
 map.needsUpdate=true;glass.color.set([0xfff7df,0x7d1235,0xe2fbff,0x875229,0xffce77][i]);glass.roughness=i===2?.42:.055
 juice.attenuationColor.set([0xffda91,0xd78e9d,0xd6eff4,0xbb7644,0xffb54a][i]);juice.color.set([0xfcc466,0x8c1833,0xe2fbff,0xa75414,0xffad2b][i]);cap.material.color.set(i===3?0x59311e:0xe2b566);cap.material.metalness=i===3?0:1
 }
 const count=2400,points=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*3),3)
 const age=new T.BufferAttribute(new Float32Array(count),1)
 points.setAttribute('age',age);points.setAttribute('position',pos)
 const mist=new T.Points(points,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{fade:{value:0}},vertexShader:'attribute float age;varying float life;void main(){life=age;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(1.7+mod(float(gl_VertexID),6.))*(1.+age*1.45);}',fragmentShader:'varying float life;uniform float fade;void main(){if(life<=0.)discard;float f=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=vec4(1.,.93,.78,fade*f*f*smoothstep(0.,.05,life)*(1.-smoothstep(.25,1.45,life)));}' }))
 scene.add(mist);mist.frustumCulled=false
 let start=-5000,origin
 const rays=Array.from({length:count},()=>new T.Vector3())
 function spray(){
 start=performance.now();origin=null
 rays.forEach(r=>{
  const phi=Math.random()*Math.PI*2,spread=.26*Math.sqrt(Math.random()),speed=3+Math.random()*5
  r.set(Math.cos(phi)*spread,Math.sin(phi)*spread,1).multiplyScalar(speed).applyQuaternion(body.quaternion)
 })}
 function draw({bloom=-1,angle=0,tilt=0,zoom=1,lighting=0,open=0,split=0,macro=0,low=false,still=false,density=1}={}){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=low?Math.min(.88,540/Math.max(w,h)):Math.min(devicePixelRatio*density,1.85,1550*density/Math.max(w,h))
 if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d)){renderer.setPixelRatio(d);renderer.setSize(w,h,false)}
 camera.aspect=w/h;camera.position.z=(bloom>=0?9.55:7.5+split*3.7+open*1.52)/zoom/Math.min(1,camera.aspect*(bloom>=0?1.04:1.45))
 camera.position.y=.16+macro*1.08+split*.69+open*.43*(1-macro);camera.updateProjectionMatrix()
 light.intensity=bloom>=0?1.48:3.2;rim.intensity=bloom>=0?1.3:2.7;bg.material.uniforms.az.value=lighting;light.position.set(Math.sin(lighting-1)*5,4,Math.cos(lighting-1)*5)
 bg.material.uniforms.baseRadius.value=1.03/(camera.aspect*camera.position.z*.574);bg.visible=bloom<0;bg.material.uniforms.floorY.value=.5-(camera.position.y+1.32)/(camera.position.z*.574);flower.group.visible=bloom>=0;body.visible=!flower.group.visible
 if(bloom>=0)flower.update(bloom)
 body.rotation.set(.075,angle,tilt,'ZXY')
 const level=balance(performance.now(),tilt,angle,still)
 const v=liquid.geometry.attributes.position
 if(bloom<0){
  for(let j=0;j<v.count;j++)if(original[j*3+1]>.3){
   v.setY(j,original[j*3+1]+level.a*v.getX(j)+level.b*v.getZ(j))
  }
  v.needsUpdate=true;liquid.geometry.computeVertexNormals()
 }
 cap.position.y=.96+open*1.12+split*1.57;cap.visible=macro<.75;ring.position.y=1.02+split*.36
 const t=(performance.now()-start)/1000
 valve.position.y=1.32+split*.81-.085*Math.min(1,t/.075)*Math.max(0,1-(Math.max(0,t-.12)/.23)**2)
 mist.visible=t>=.07&&t<1.6&&body.visible&&macro>.5
 if(mist.visible){
 origin??=hole.getWorldPosition(new T.Vector3())
 points.setDrawRange(0,low?700:count);mist.material.uniforms.fade.value=.55*(1-t/1.6)
 for(let i=0;i<points.drawRange.count;i++){const r=rays[i],k=Math.max(0,t-.07-(i%131)/131*.19),s=1-Math.exp(-k);age.setX(i,k);pos.setXYZ(i,origin.x+r.x*s,origin.y+r.y*s+k*.11*Math.sin(i+k*5),origin.z+r.z*s)}
 age.needsUpdate=true
 pos.needsUpdate=true}
 renderer.render(scene,camera)
 return (macro>.5&&t<1.6)||level.active
 }
 return {draw,variant,spray,dispose(){scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});env.dispose();renderer.dispose()}}
}
