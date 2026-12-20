import {box,quad,section,local,solid,roads,hit,buildings,mats,canvasTex,hypot,clamp} from './engine.js'
import {ground,drive,fieldRoad,pondLink,revisedRoads} from './site.js'
import * as T from 'three'

// Roadside detail follows the approved centrelines. Crossings, apron entries
// and the final metres at junctions must remain flush with the road surface.
function edges(){
 const lanes=[]
 for(const {points,w,k} of roads){
  if(k!=='road'&&w>6)continue
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],len=hypot(u-x,v-z)
   if(len)lanes.push({points,x,z,c:(u-x)/len,s:(v-z)/len,len,r:w*.5,k})
  }
 }
 const noKerb=(x,z,lane)=>{
  if(x>151&&x<161&&z<-63||x>217&&x<231&&z>-17||x>-134&&x< -82&&z< -67)return true
  for(const a of lanes){
   if(a===lane||a.points===lane.points&&a.k!==lane.k)continue
   const u=x-a.x,v=z-a.z,T=clamp(u*a.c+v*a.s,0,a.len)
   if((u-T*a.c)**2+(v-T*a.s)**2<(a.r+(a.points===lane.points?.06:.52))**2)return true
  }
  return false
 }
 for(const lane of lanes){
  const {points,x,z,c,s,len,r,k}=lane
  if(k!=='road'||!(points===drive||points===fieldRoad||points===pondLink||revisedRoads.some(r=>r[1]===points)||points[0][0]===-153||points[0][0]===189||points.length===2&&x===493.7))continue
  const y=points===drive?.202:revisedRoads.some(r=>r[1]===points)?.181:.17
  const pt=(t,d,h)=>{const a=x+c*t-s*d,b=z+s*t+c*d;return [a,ground(a,b)+y+h,b]}
  for(const side of [-1,1]){
   const n=Math.ceil(len/1.26)
   for(let j=0;j<n;j++){
    const t=j*len/n,u=(j+1)*len/n
    const [a,,b]=pt((t+u)*.5,side*(r+.09),0)
    const [x0,,z0]=pt(t,side*(r+.09),0),[x1,,z1]=pt(u,side*(r+.09),0)
    if(noKerb(x0,z0,lane)||noKerb(x1,z1,lane)||noKerb(a,b,lane)||buildings.some(o=>hit(o,a,b,.75)))continue
    const near=side*(r-.012),far=side*(r+.17),P=(l,h)=>pt(l,near,h),Q=(l,h)=>pt(l,far,h)
    const stone=[0xc9c5b9,0xc0beba,0xc4c2b9,0xbfbeb6,0xcac7be][j%5]
    const v=t+.009,w=u-.009
    quad(P(v,.079),P(w,.079),Q(w,.079),Q(v,.079),stone)
    quad(P(v,-.055),P(w,-.055),P(w,.079),P(v,.079),0x9d9c94,'flat',1,1,.7)
    quad(Q(w,-.125),Q(v,-.125),Q(v,.079),Q(w,.079),0xb2b0a7)
    for(const l of [v,w])quad(P(l,-.09),Q(l,-.09),Q(l,.079),P(l,.079),0x827f78)
    // Recessed catch basins with transverse slots, on the low side of the kerb.
    if(j%15===7){
     const mid=(t+u)*.5,drain=(l,d,h)=>pt(mid+l,side*(r-d),h)
     quad(drain(-.34,.04,.021),drain(.34,.04,.021),drain(.34,.37,.021),drain(-.34,.37,.021),0x4c5658)
     for(let q=-4;q<=4;q++){
      let d=q*.069
      quad(drain(d-.019,.078,.024),drain(d+.019,.078,.024),drain(d+.019,.33,.024),drain(d-.019,.33,.024),0x202c30)
     }
    }
   }
  }
 }
}

// A single atlas keeps the ten dormitory numbers and the three teaching
// building plaques in one material. Its faces are modelled on the outer wall.
const signs=['第一教学楼','第二教学楼','第四教学楼',...Array.from({length:10},(_,i)=>(i+1)+' 栋')]
export function buildingPlate(label,x,y,z,w,h){
 if(!mats.plate){
  const map=canvasTex(1024,2048,g=>{
   signs.forEach((name,i)=>{
    const x=i%2*512,y=Math.floor(i/2)*288
    g.fillStyle='#174458';g.fillRect(x,y,512,288)
    g.strokeStyle='#c9b481';g.lineWidth=5;g.strokeRect(x+12,y+12,488,264)
    g.fillStyle='#fff5d9';g.textAlign='center';g.textBaseline='middle'
    g.font='bold '+(i<3?204:155)+'px Microsoft YaHei, sans-serif';g.fillText(name,x+256,y+145,443)
   })
  })
  mats.plate=new T.MeshBasicMaterial({map})
 }
 const i=signs.indexOf(label),u=(i%2*512+3)/1024,U=u+506/1024,V=1-(Math.floor(i/2)*288+3)/2048,v=V-282/2048
 box(x,y-.025,z,w+.058,h+.05,.084,0x927c58)
 quad([x-w/2,y,z+.046],[x+w/2,y,z+.046],[x+w/2,y+h,z+.046],[x-w/2,y+h,z+.046],0xffffff,'plate',[u,v,U,v,U,V,u,V])
}
// The north-west annex sits below the connector. Follow the bevel of the
// road and keep the retaining face and rail outside the sidewalk.
function retaining(){
 const run=[[-118,-218.55],[-79.7,-218.55],[-73.66,-210.12],[-73.66,-183]]
 for(let i=1;i<run.length;i++){
  const [x,z]=run[i-1],[u,v]=run[i],l=hypot(u-x,v-z),n=Math.ceil(l/2.4)
  local(x,0,z,Math.atan2(v-z,u-x),()=>{
   const h=t=>ground(x+(u-x)*t/n,z+(v-z)*t/n)+.16
   for(let j=0;j<n;j++){
    const a=l*j/n,b=l*(j+1)/n,A=h(j),B=h(j+1)
    const fill=(lo,hi,w,c,k='flat')=>{
     for(const side of [-w,w])quad([a,A+lo,side],[b,B+lo,side],[b,B+hi,side],[a,A+hi,side],c,k,(b-a)/2,(hi-lo)/2,.76)
     quad([a,A+hi,w],[b,B+hi,w],[b,B+hi,-w],[a,A+hi,-w],c)
    }
    fill(-6.38,.09,.159,0xb3afa5,'wall')
    fill(.09,.159,.19,0xd0ccc0)
    box(a,A+.14,0,.094,1.07,.094,0x375553)
    for(const y of [.51,.82,1.16])fill(y,y+.06,.037,0x426663)
   }
   solid(l/2,h(0)-.36,0,l,1.57,.32,false)
  })
 }
}
export function streets(){section('Road_detail');edges();retaining()}

