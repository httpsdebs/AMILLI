// Sample the macro at the screen-space position of a spherical water lens.
export function waterLens(container,source){
 const size=136,texture=document.createElement('canvas'),surface=document.createElement('canvas')
 surface.width=surface.height=size
 const ctx=surface.getContext('2d'),frame=ctx.createImageData(size,size)
 const photo=new Image()
 let data,n,previous
 photo.onload=()=>{
 n=photo.naturalWidth
 texture.width=texture.height=n
 const c=texture.getContext('2d')
 c.drawImage(photo,0,0);data=c.getImageData(0,0,n,n).data
 }
 photo.src=source
 container.prepend(surface)
 return function sample(x,y,w,h){
 if(!data||previous===x+y*w)return
 previous=x+y*w
 const edge=Math.max(w,h),cx=(w*x/100+(edge-w)*.5)/edge,cy=(h*y/100+(edge-h)*.54)/edge
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
 const u=i*2/size-1,v=j*2/size-1,r=u*u+v*v
 if(r>=1)continue
 const z=Math.sqrt(1-r),factor=.062/(.29+z)
 const sx=Math.max(0,Math.min(n-1,Math.floor((cx-u*factor)*n)))
 const sy=Math.max(0,Math.min(n-1,Math.floor((cy-v*factor)*n)))
 const a=(j*size+i)*4,b=(sy*n+sx)*4
 const shine=242*Math.exp(-75*((u+.39)**2+(v+.56)**2))+120*(1-z)**3+85*Math.exp(-30*((u-.23)**2+(v-.71)**2))
 for(let k=0;k<3;k++)frame.data[a+k]=data[b+k]*(.64+.31*z)+shine
 frame.data[a+3]=255
 }
 ctx.putImageData(frame,0,0)
 }
}
