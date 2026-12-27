// Sample the macro at the screen-space position of a spherical water lens.
export function waterLens(container,source,product,ready){
 const size=136,texture=document.createElement('canvas'),surface=document.createElement('canvas')
 surface.width=surface.height=size
 const ctx=surface.getContext('2d'),frame=ctx.createImageData(size,size)
 const photo=new Image()
 let data,n,previous,bottle
 const pack=new Image()
 pack.onload=()=>{
  const poster=document.createElement('canvas');poster.width=poster.height=size
  const c=poster.getContext('2d');c.drawImage(pack,0,0,size,size)
  bottle=c.getImageData(0,0,size,size).data;previous=null;ready()
 }
 pack.src=product
 photo.onload=()=>{
 n=photo.naturalWidth
 texture.width=texture.height=n
 const c=texture.getContext('2d')
 c.drawImage(photo,0,0);data=c.getImageData(0,0,n,n).data;ready()
 }
 photo.src=source
 container.prepend(surface)
 return function sample(x,y,w,h,fall){
 if(!data||previous===[x,y,w,h,fall].join())return
 previous=[x,y,w,h,fall].join()
 const edge=Math.max(w,h),cx=(w*x/100+(edge-w)*.5)/edge,cy=(h*y/100+(edge-h)*.54)/edge
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
 const u=i*2/size-1,v=j*2/size-1,r=u*u+v*v
 if(r>=1)continue
 const z=Math.sqrt(1-r),factor=.062/(.29+z)
 const sx=Math.max(0,Math.min(n-1,Math.floor((cx-u*factor)*n)))
 const sy=Math.max(0,Math.min(n-1,Math.floor((cy-v*factor)*n)))
 const a=(j*size+i)*4,b=(sy*n+sx)*4
 const shine=242*Math.exp(-75*((u+.39)**2+(v+.56)**2))+120*(1-z)**3+85*Math.exp(-30*((u-.23)**2+(v-.71)**2))
 const f=.45/(.83+.38*z),px=Math.floor(size*(.5+u*f)),py=Math.floor(size*(.5+v*f))
 const spot=(Math.min(size-1,Math.max(0,py))*size+Math.min(size-1,Math.max(0,px)))*4
 const weight=bottle?fall*fall*(3-2*fall):0
 for(let k=0;k<3;k++)frame.data[a+k]=(data[b+k]*(1-weight)+(bottle?.[spot+k]||0)*weight)*(.64+.31*z)+shine
 frame.data[a+3]=255
 }
 ctx.putImageData(frame,0,0)
 }
}
