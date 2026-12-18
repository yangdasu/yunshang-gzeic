import {BufferGeometry,BufferAttribute,Box3,Vector3,Sphere,Mesh} from 'three'

// Keep one copy of the full resolution vertex attributes. Only indices and bounds
// are local to each patch. WebGL uploads each shared attribute just once.
function tile(source,indices,bounds){
 const g=new BufferGeometry()
 for(const [name,attr] of Object.entries(source.attributes))g.setAttribute(name,attr)
 g.setIndex(new BufferAttribute(indices,1))
 g.boundingBox=bounds
 g.boundingSphere=bounds.getBoundingSphere(new Sphere())
 return g
}
// Test a fan against every metre sample. Keep the entire perimeter so that
// adjoining patches always share identical edges, including around ramps.
function gradePatch(pos,nx,origin,size,out){
 const h=i=>pos[3*i+1],half=size/2,center=origin+half*(nx+1)
 const row=nx*size,top=origin+row,right=origin+size
 const H=h(center)
 for(let dz=1;dz<size;dz++)for(let dx=1;dx<size;dx++){
  const u=dx-half,v=dz-half,d=Math.max(Math.abs(u),Math.abs(v))
  if(!d)continue
  const side=Math.abs(u)>Math.abs(v),t=half+(side?v:u)*half/d,j=Math.floor(t)
  const a=side?(u<0?origin:right)+j*nx:(v<0?origin:top)+j
  const Y=h(a)+(t-j)*(h(a+(side?nx:1))-h(a))
  if(Math.abs(H+(Y-H)*d/half-h(origin+dz*nx+dx))>.028){
   if(size>4){
    for(let i of [0,half,half*nx,half*(nx+1)])gradePatch(pos,nx,origin+i,half,out)
   }else{
    for(let z=0;z<size;z++)for(let x=0;x<size;x++){
     const k=origin+z*nx+x;out.push(k,k+nx,k+nx+1,k+nx+1,k+1,k)
    }
   }
   return
  }
 }
 for(let i=0;i<size;i++){
  const l=origin+i*nx,r=right+i*nx,b=origin+i,t=top+i
  out.push(center,l,l+nx,center,r+nx,r,center,b+1,b,center,t,t+1)
 }
}
export function addTerrain(scene,source,material,nx,nz){
 const cells=184,pos=source.attributes.position.array,idx=source.index.array
 for(let row=0;row<nz-1;row+=cells)for(let col=0;col<nx-1;col+=cells){
  const w=Math.min(cells,nx-1-col),h=Math.min(cells,nz-1-row)
  const indices=[],W=w-w%8,H=h-h%8
  for(let j=0;j<H;j+=8)for(let i=0;i<W;i+=8)gradePatch(pos,nx,(row+j)*nx+col+i,8,indices)
  let bottom=Infinity,top=-Infinity
  for(let j=0;j<=h;j++){
   const start=((row+j)*(nx-1)+col)*6
   if(j<h)for(let k=start+(j<H?6*W:0);k<start+6*w;k++)indices.push(idx[k])
   for(let p=3*((row+j)*nx+col)+1,end=p+3*w;p<=end;p+=3){
    bottom=Math.min(bottom,pos[p]);top=Math.max(top,pos[p])
   }
  }
  const a=3*(row*nx+col),b=3*((row+h)*nx+col+w)
  const bounds=new Box3(new Vector3(pos[a],bottom,pos[a+2]),new Vector3(pos[b],top,pos[b+2]))
  const mesh=new Mesh(tile(source,new Uint32Array(indices),bounds),material)
  mesh.name='Kaili_Terrain';mesh.receiveShadow=true;mesh.userData.ground=true
  scene.add(mesh)
 }
}

// Batch nearby faces without moving vertices or modifying original part ranges.
// Neighbouring groups share buffers. Sparse details stay in one draw call.
export function addFinish(scene,source,material,key,ranges){
 const pos=source.attributes.position.array,idx=source.index.array
 const split=idx.length>125000 && !['ridge','ao'].includes(key)
 const size=key==='city'?520:key==='flat'?138:245,groups=new Map(),tmp=new Vector3()
 let part=0,last=null
 for(let i=0;i<idx.length;i+=6){
  const off=idx[i]*3
  const bucket=split?Math.floor((pos[off]+270)/size)+Math.floor((pos[off+2]+350)/size)*128:0
  let piece=groups.get(bucket)
  if(!piece){piece={indices:[],bounds:new Box3(),parts:[]};groups.set(bucket,piece)}
  const {indices,bounds,parts}=piece
  while(idx[i]>=ranges[part].end)part++
  last=parts[parts.length-1]
  if(!last||last.end!==idx[i]||last.name!==ranges[part].name)parts.push({name:ranges[part].name,start:idx[i],end:idx[i]+4})
  else last.end+=4
  for(let v=off;v<off+12;v+=3)bounds.expandByPoint(tmp.fromArray(pos,v))
  for(let j=i;j<i+6;j+=3){
   const a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3
   if((pos[a]===pos[b]&&pos[a+1]===pos[b+1]&&pos[a+2]===pos[b+2])||
      (pos[b]===pos[c]&&pos[b+1]===pos[c+1]&&pos[b+2]===pos[c+2]))continue
   indices.push(idx[j],idx[j+1],idx[j+2])
  }
 }
 for(const {indices,bounds,parts} of groups.values()){
  if(!indices.length)continue
  if(key.startsWith('leaf'))bounds.expandByScalar(.15)
  const m=new Mesh(tile(source,new idx.constructor(indices),bounds),material)
  m.name=key;m.userData.parts=parts
  m.receiveShadow=!['city','ridge','lit'].includes(key)&&!key.startsWith('leaf')
  m.castShadow=!['city','ridge','glass','pave','grass','road','pitch','lit','ao','field','sport'].includes(key)&&!key.startsWith('s')
  scene.add(m)
 }
}
