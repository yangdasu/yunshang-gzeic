// Local profiles in metres. Keep the existing terraces and stair treads outside
// the shoulders. Sample once on the same metre grid as the terrain mesh.
const routes=[
 [4.18,[[-121,-222,12.39],[-89,-222,13.26],[-82,-222,13.58],[-78,-222,13.69],[-70,-211,13.91]]],
 [4.25,[[-70,-186,11.4],[-70,-192,12],[-70,-205,13.36],[-70,-211,13.91]]],
 [3.25,[[-70,-211,13.91],[-58,-215,15.06],[-53,-215,15.38]]],
 [2.85,[[189,-191,4.75],[189,-208,3.60],[188,-221,3.03],[188,-229,2.64]]],
 [3.25,[[132,-192.31,10.0],[149,-191.92,9.27],[159,-191.69,8.5],[179,-191.23,5.72],[189,-191,4.75],[193,-187,4.64],[201,-171,3.99],[205,-158,3.62]]],
 [1.65,[[203.5,-163,3.68],[206.1,-164.4,3.58],[207.9,-160.9,3.28],[210.4,-163,2.39],[212.8,-166.4,1.10],[214.6,-166,.55],[218.8,-162.3,-1.13],[220.7,-159.7,-2.07],[221.8,-154.1,-3.79],[223.3,-152.6,-4.37],[227.3,-149.9,-5.11]]],
 [2.95,[[106,-67,-1.23],[110,-73,-.43],[119,-86,2.37],[126,-90,3.15],[133,-94,3.64]]],
 [3.8,[[88,-67,-.38],[106,-67,-1.23],[114,-67.4,-1.66],[135,-68.45,-3.06],[148,-69.1,-3.8],[155,-67.5,-4],[165,-61.5,-4.12]]],
 [3.05,[[96,56,-1.43],[118,55,-3.60],[127,54.06,-3.78],[139,52.8,-3.82],[154,45,-4.04],[156,39,-4.04],[156,32,-4.04]]],
 [1.64,[[170,33,-4.52],[170,45,-4.52],[178,46,-4.5],[197,40,-4.51],[218,32,-4.51],[229,24,-4.51],[230,12,-4.51],[220,3,-4.51],[202,2,-4.54]]]
]
const {min,max,hypot,exp,floor,ceil}=Math
const clamp=t=>min(1,max(0,t))
export function gradeSurface(raw){
 // Blend projected neighbours around tight bends to avoid a jump between two
 // different chainages at the angle bisector. A light camber drains the asphalt.
 const W=576,H=320,N=W*H,idx=(x,z)=>x+240+(z+250)*W
 const amount=new Float32Array(N),height=new Float32Array(N),weight=new Float32Array(N)
 for(const [w,points] of routes)for(let i=1;i<points.length;i++){
  const [a,b,h]=points[i-1],[u,v,k]=points[i],dx=u-a,dz=v-b,L=dx*dx+dz*dz
  const shoulder=w<2?1.65:2.35,r=w+shoulder
  for(let z=floor(min(b,v)-r);z<=ceil(max(b,v)+r);z++){
   for(let x=floor(min(a,u)-r);x<=ceil(max(a,u)+r);x++){
    const along=((x-a)*dx+(z-b)*dz)/L,t=clamp(along),d=hypot(x-a-t*dx,z-b-t*dz)
    if(d>=r)continue
    const j=idx(x,z),s=clamp((r-d)/shoulder),mix=s*s*(3-2*s)
    const f=mix*exp(-d*d/(w<2?2.8:5.6))
    amount[j]=max(amount[j],mix)
    const station=(i===1&&along<0||i===points.length-1&&along>1)?along:t
    height[j]+=f*(h+(k-h)*station-(w>2?.012*d:0));weight[j]+=f
   }
  }
 }
 for(let i=0;i<N;i++)if(amount[i])height[i]/=weight[i]
 // Smooth the tight, descending switchbacks using only samples on the path.
 for(let pass=0;pass<3;pass++){
  const next=[]
  for(let z=-171;z<=-145;z++)for(let x=205;x<=231;x++){
   const i=idx(x,z)
   if(!amount[i])continue
   let sum=0,den=0
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const j=i+a+W*b,f=(a?1:2)*(b?1:2)*amount[j]
    if(f){sum+=height[j]*f;den+=f}
   }
   next.push([i,sum/den])
  }
  for(const [i,h] of next)height[i]=h
 }
 for(let i=0;i<N;i++)if(amount[i]){
  const x=i%W-240,z=floor(i/W)-250
  height[i]=amount[i]*height[i]+(1-amount[i])*raw(x,z)
 }
 return (x,z)=>{
  const y=raw(x,z)
  if(x< -133||x>238||z< -246||z>63)return y
  const a=floor(x),b=floor(z),i=idx(a,b),s=x-a,t=z-b
  const j=i+W
  if(!(amount[i]||amount[i+1]||amount[j]||amount[j+1]))return y
  // Use absolute heights here. Interpolating an offset over the nonlinear
  // building pads creates sub-metre pits even when all grid nodes are flat.
  const A=amount[i]?height[i]:raw(a,b),B=amount[i+1]?height[i+1]:raw(a+1,b)
  const C=amount[j]?height[j]:raw(a,b+1),D=amount[j+1]?height[j+1]:raw(a+1,b+1)
  return (1-t)*((1-s)*A+s*B)+t*((1-s)*C+s*D)
 }
}
