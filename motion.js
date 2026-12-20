import {diningPlans,towerCenter} from './dining.js'
import {colliders,hit,clamp,lerp,hypot,buildings} from './engine.js'
import {banks,walks} from './pond.js'
import {ground,spans,dormStep} from './site.js'
const buckets=new Map()
function key(x,z){return Math.floor(x/16)+Math.floor(z/16)*256}
function inside(x,z,polygon){
 let v=false
 for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
  let [a,b]=polygon[i],[u,w]=polygon[j]
  if((b>z)!==(w>z)&&x<(u-a)*(z-b)/(w-b)+a)v=!v
 }
 return v
}
function near(x,z,path,width){
 let best=width,level=null
 for(let i=1;i<path.length;i++){
  const [a,b,y=0]=path[i-1],[u,v,Y=0]=path[i],dx=u-a,dz=v-b
  const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)),d=hypot(x-a-t*dx,z-b-t*dz)
  if(d<best){best=d;level=lerp(y,Y,t)}
 }
 return level
}
export function floorAt(x,z,y){
 const stair=dormStep(x,z)
 if(stair!==null)return stair
 const g=ground(x,z)+.192
 if(x>5.7&&x<10.31&&Math.abs(z+155.46)<6.96)return Math.max(g,x<9.27?17.63:x<9.62?17.48:x<9.96?17.34:17.2)
 if(x< -14&&x> -24&&z< -169&&z> -177){
  const r=hypot(x-towerCenter[0],z-towerCenter[1])
  if(r<4.35)return Math.max(g,r<3.81?17.48:r<4.08?17.31:17.14)
 }
 if(x< -138&&x>-166&&z< -209&&z> -271){
  const h=near(x,z,spans,1.61)
  if(h!==null&&Math.abs(y-h)<.89)return Math.max(h+.04,g)
  if(y-g>1.1)return null
 }
 if(x>171&&x<229&&z>-45&&z<47){
  if(walks.some(path=>near(x,z,path,.97)!==null)||hypot(x-189.6,z+22.8)<3.9||hypot(x-196.5,z-27.5)<3.9)return -4.08
  if(banks.some(poly=>inside(x,z,poly)))return null
 }
 if(x>=-129&&x<=-87&&z>=-76&&z< -69.1)return Math.max(g,3.99-Math.max(0,z+70.8)*.37)
 if(x>=-144&&x<=-95&&z>=-52&&z<=52)return 2.01
 if(x>-191.08&&x<-186.39&&z>-98.95&&z<-85.12){
  const j=Math.min(24,Math.ceil((-85.12-z)/.46))
  return Math.max(g,4.34+(.05+j*.145)*1.342+.035)
 }
 if(x>-186.47&&x<-175.3&&z>-98.9&&z<-93.8)return Math.max(g,4.35+Math.min(.39,(-93.8-z)*.36))
 return g
}
export function blocked(x,z,r=.29){
 if(x< -263||x>565||z< -338||z>137)return true
 if(x> -44&&x<34&&z> -177&&z< -126){
  if(hypot(x-towerCenter[0],z-towerCenter[1])<2.67+r)return true
  for(const p of diningPlans)if(inside(x,z,p)||near(x,z,p,r+.11)!==null)return true
  if(Math.abs(x-5.75)<r+.11&&z>=-175.12&&z<=-142.08)return true
  if(Math.abs(z+148.45)<r+.11&&x>=5.75&&x<=33)return true
 }
 if(x<=-159.8&&x>=-178&&z>=-98&&z< -84&&hypot(x+163.8,z+97.56)<13.52)return true
 return buckets.get(key(x,z))?.some(o=>hit(o,x,z,r))||false
}
export function initCollision(){
 // Geometry is created after these modules are imported.
 buckets.clear()
 for(let o of colliders){
  const r=hypot(o.w,o.d)+1
  for(let a=Math.floor((o.x-r)/16);a<=Math.floor((o.x+r)/16);a++)for(let b=Math.floor((o.z-r)/16);b<=Math.floor((o.z+r)/16);b++){
   const k=a+256*b;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o)
  }
 }
}
export function move(p,dx,dz){
 const n=Math.max(1,Math.ceil(hypot(dx,dz)/.18))
 const step=(x,z)=>{
  if(blocked(x,z))return false
  const y=floorAt(x,z,p.y)
  if(y===null||Math.abs(p.y-y)>=.34)return false
  Object.assign(p,{x,y,z});return true
 }
 for(let i=0;i<n;i++){
  if(step(p.x+dx/n,p.z+dz/n))continue
  if(dx&&step(p.x+dx/n,p.z))continue
  if(dz)step(p.x,p.z+dz/n)
 }
}
export function safe(x,z){
 for(let r=0;r<=15;r+=.5)for(let j=0;j<24;j++){
  let u=x+r*Math.cos(j*Math.PI/12),v=z+r*Math.sin(j*Math.PI/12),y=floorAt(u,v,ground(u,v))
  if(y!==null&&!blocked(u,v,.55))return {x:u,z:v,y}
 }
 return {x:0,z:0,y:.19}
}
