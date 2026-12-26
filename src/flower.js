import * as T from 'three'
export function lily(){
 const group=new T.Group(),parts=[],pi=Math.PI
 const tex=document.createElement('canvas');tex.width=512;tex.height=512
 const c=tex.getContext('2d'),g=c.createLinearGradient(0,512,0,0)
 ;['#788032','#e8ddab','#ece1cb','#f8edda'].forEach((s,i)=>g.addColorStop(i/3,s))
 c.fillStyle=g;c.fillRect(0,0,512,512)
 for(let i=0;i<600;i++){c.fillStyle='rgba(119,91,28,'+Math.random()*.09+')';c.fillRect(Math.random()*512,0,Math.random()*3,512)}
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace
 function tube(points,r,color){
 const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),32,r,10),new T.MeshStandardMaterial({color}));group.add(m);return m}
 tube([[0,0,0],[.2,-1,0],[-.1,-5,0]],.064,0x647337)
 for(let i=0;i<6;i++){
 const geo=new T.PlaneGeometry(1,1,24,48),m=new T.Mesh(geo,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.64}))
 m.rotation.y=i*pi/3;group.add(m)
 const a=tube([[0,0,0],[0,.68,.07],[0,1.1+i*.034,.35]],.014,0xf7e4a5)
 const b=tube([[-.105,1.09+i*.034,.32],[0,1.12+i*.034,.35],[.105,1.08+i*.034,.36]],.039,0x9b4311)
 parts.push(p=>{
 let t=T.MathUtils.smootherstep(p,i%2*.13+i*.015,.83+i*.03)
 a.scale.setScalar(t);b.scale.setScalar(t)
 a.rotation.order=b.rotation.order='YXZ';a.rotation.set(.2*t,i*pi/3,0);b.rotation.copy(a.rotation)
 const v=geo.attributes.position
 let y=0,z=.04
 for(let j=0;j<=48;j++){
 const f=j/48,d=Math.sin(pi*f),angle=.61*Math.cos(pi*f)+t*(.12+3.2*f)+.09*Math.sin(i)*t
 if(j){y+=.05*Math.cos(angle);z+=.05*Math.sin(angle)}
 for(let k=0;k<=24;k++){
 const u=k/12-1,w=Math.pow(d,.72)*(.34+t*(i%2?.24:.37)),h=u*u*w*(-.26+.065*Math.sin(17*f+i))+.025*Math.cos(u*7)*d
 v.setXYZ(j*25+k,u*w+.05*d*Math.sin(i),y-h*Math.sin(angle),z+h*Math.cos(angle))
 }}
 v.needsUpdate=true;geo.computeVertexNormals()
 })}
 return {group,update(p){parts.forEach(fn=>fn(p));group.rotation.set(.2+.93*p,.14*p,.65-.51*p);group.position.y=-.85+.74*p}}
}
