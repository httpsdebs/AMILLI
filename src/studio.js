import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {lily} from './flower'
export function studio(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:false}),scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,50)
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.transmissionResolutionScale=.72;const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pm.fromScene(room,.03)
 scene.environment=env.texture;room.dispose();pm.dispose()
 const light=new T.DirectionalLight(0xffebbd,3),flower=lily(),body=new T.Group()
 scene.environmentIntensity=.78;scene.add(light,body,flower.group)
 function mat(opt){return new T.MeshPhysicalMaterial(opt)}
 function mesh(geo,material,parent=body){let m=new T.Mesh(geo,material);parent.add(m);return m}
 
 // The lit cyclorama is part of the transmission pass. Fade its perimeter into the page.
 const bg=mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 depthWrite:false,uniforms:{tone:{value:new T.Color()},floorY:{value:.16}},
 vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,.999,1.);}',
 fragmentShader:`varying vec2 coord;uniform vec3 tone;uniform float floorY;
 void main(){
 vec2 p=coord-vec2(.55,.56);
 float beam=exp(-8.*abs(p.x-p.y*.58+.16));
 float l=.28+.92*exp(-6.*dot(p,p))+.55*beam;
 float floorLight=exp(-16.*abs(coord.y-floorY));
 float shadow=exp(-length((coord-vec2(.5,floorY))*vec2(7.,44.)));
 vec3 c=(tone*l+vec3(.22,.148,.055)*floorLight)*(1.-shadow);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
 }),scene)
 bg.frustumCulled=false;bg.renderOrder=-10
 const gold=mat({color:0xe2b566,roughness:.27,metalness:1}),glass=mat({transmission:.96,ior:1.51,roughness:.09,thickness:.32,clearcoat:1,side:T.DoubleSide}),juice=mat({transmission:.92,ior:1.36,roughness:.08,thickness:1.6,attenuationDistance:1})
 function spin(points,material,parent){return mesh(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),96),material,parent)}
 const jar=spin([[0,-1.32],[.87,-1.32],[.95,-1.31],[.99,-1.27],[1,-1.21],[1,.62],[.99,.72],[.96,.77],[.9,.81],[.78,.83],[.32,.87],[.26,.91],[.24,1.07],[.16,1.07],[.16,.85],[.27,.78],[.8,.73],[.89,.69],[.92,.6],[.92,-1.02],[.86,-1.1],[0,-1.1]],glass)
 const liquid=spin([[0,-1.09],[.84,-1.09],[.91,-1.02],[.91,.44],[.9,.46],[.88,.44],[0,.44]],juice),original=liquid.geometry.attributes.position.array.slice()
 function cyl(r,h,y,material,parent){const m=mesh(new T.CylinderGeometry(r,r,h,80),material,parent);m.position.y=y;return m}
 const ring=cyl(.293,.19,1.02,gold),valve=cyl(.174,.29,1.32,gold),hole=cyl(.045,.015,0,mat({color:0x15110a}),valve)
 hole.rotation.x=Math.PI/2;hole.position.z=.174
 cyl(.069,.42,1.16,gold);cyl(.018,1.95,-.05,mat({transparent:true,opacity:.44}))
 const cap=spin([[.32,0],[.45,0],[.47,.02],[.47,.065],[.46,.075],[.47,.084],[.47,.66],[.46,.69],[.42,.7],[0,.7]],gold.clone())
 const label=document.createElement('canvas');label.width=1024;label.height=768
 const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace
 const paper=mesh(new T.CylinderGeometry(1.006,1.006,1.1,80,1,true,-.78,1.56),new T.MeshBasicMaterial({map}));paper.position.y=-.21
 function variant(i,title){
 bg.material.uniforms.tone.value.set([0x706740,0x692337,0x748581,0x644329,0xba7331][i])
 const c=label.getContext('2d');c.fillStyle='#f1e7d1';c.fillRect(0,0,1024,768);c.strokeStyle='#bb9554';c.lineWidth=5;c.strokeRect(20,20,984,728)
 c.textAlign='center';c.fillStyle='#120a05'
 for(const [s,y,size] of [['A',130,86],['M',150,64],['A M I L L I',300,124],[title,505,86],['E A U   D E   P A R F U M',657,42]]){c.font="bold "+size+'px "Cormorant Garamond",serif';c.fillText(s,512,y)}
 map.needsUpdate=true;glass.color.set([0xfff7df,0x7d1235,0xe2fbff,0x875229,0xffce77][i]);glass.roughness=i===2?.42:.055
 juice.color.set([0xfcc466,0x8c1833,0xe2fbff,0xa75414,0xffad2b][i]);cap.material.color.set(i===3?0x59311e:0xe2b566);cap.material.metalness=i===3?0:1
 }
 const count=2400,points=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*3),3)
 points.setAttribute('position',pos)
 const mist=new T.Points(points,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{fade:{value:0}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=2.+mod(float(gl_VertexID),9.);}',fragmentShader:'uniform float fade;void main(){float f=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=vec4(1.,.93,.78,fade*f*f);}' }))
 scene.add(mist);mist.frustumCulled=false
 let start=-5000,rays=[],origin,velocity=0,slope=0
 function spray(){
 start=performance.now();origin=hole.getWorldPosition(new T.Vector3())
 rays=Array.from({length:count},()=>new T.Vector3((Math.random()-.5)*1.9,(Math.random()-.5)*1.9,3+Math.random()*4).applyQuaternion(body.quaternion))}
 function draw({bloom=-1,angle=0,tilt=0,zoom=1,lighting=0,open=0,split=0,macro=0,low=false}={}){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=low?Math.min(.88,540/Math.max(w,h)):Math.min(devicePixelRatio,1.55,1450/Math.max(w,h))
 if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d)){renderer.setPixelRatio(d);renderer.setSize(w,h,false)}
 camera.aspect=w/h;camera.position.z=(bloom>=0?8.55:7.5+split*3.7+open*1.52)/zoom/Math.min(1,camera.aspect*(bloom>=0?1.04:1.45))
 camera.position.y=.14+macro*1.14+split*.69+open*.43;camera.updateProjectionMatrix()
 light.position.set(Math.sin(lighting-1)*5,4,Math.cos(lighting-1)*5)
 bg.visible=bloom<0;bg.material.uniforms.floorY.value=.5-(camera.position.y+1.32)/(camera.position.z*.574);flower.group.visible=bloom>=0;body.visible=!flower.group.visible
 if(bloom>=0)flower.update(bloom)
 body.rotation.set(.11,angle,tilt,'ZXY')
 velocity=(velocity+(-tilt-slope)*.17)*.81;slope+=velocity
 const v=liquid.geometry.attributes.position
 for(let j=0;j<v.count;j++)if(original[j*3+1]>.3)v.setY(j,original[j*3+1]+slope*(v.getX(j)*Math.cos(angle)+v.getZ(j)*Math.sin(angle)))
 v.needsUpdate=true;liquid.geometry.computeVertexNormals()
 cap.position.y=.96+open*1.12+split*1.57;cap.visible=macro<.75;ring.position.y=1.02+split*.36
 const t=(performance.now()-start)/1000
 valve.position.y=1.32+split*.81-.085*Math.max(0,1-5*t)
 mist.visible=t<1.6&&body.visible
 if(mist.visible){
 points.setDrawRange(0,low?700:count);mist.material.uniforms.fade.value=.55*(1-t/1.6)
 rays.forEach((r,i)=>{const k=Math.max(0,t-i/count*.19),s=1-Math.exp(-k);pos.setXYZ(i,origin.x+r.x*s,origin.y+r.y*s+k*.11*Math.sin(i+k*5),origin.z+r.z*s)})
 pos.needsUpdate=true}
 renderer.render(scene,camera)
 return mist.visible||Math.abs(velocity)+Math.abs(slope+tilt)>.001
 }
 return {draw,variant,spray,dispose(){scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});env.dispose();renderer.dispose()}}
}
