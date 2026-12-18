import {buildings,colliders,hit,roads,lampPools,treeSpots} from './engine.js'
import {ground} from './site.js'
import {places} from './atlas.js'

// Elliptical planting areas. Keep open sightlines through the middle of the campus.
const zones=[
 ['西侧附楼',-177,-169,48,32,8,24],['西侧林缘',-232,-190,27,45,10,18],
 ['天桥西坡',-206,-230,43,14,9,15],['西侧小路',-222,-98,32,39,8,16],
 ['第四教学楼西侧',-242,-4,17,68,10,20],['第四教学楼前',-177,-6,20,45,6,12],
 ['运动场外围',-173,77,73,11,9,23],['南侧林带',-58,76,72,8,8,17],
 ['宿舍北侧',-8,-121,59,12,5.6,14],['宿舍楼间',24,-95,76,6,5.4,11],
 ['食堂西侧',-52,-164,9,37,6,10],['食堂北侧',17,-188,45,11,6,9],
 ['食堂东侧',74,-152,26,34,6.6,17],['宿舍步道',111,-146,26,38,7,19],
 ['宿舍坡地',165,-168,48,22,7,18],['北侧林带',131,-224,62,12,8.5,17],
 ['二食堂外侧',225,-204,32,22,9,13],['第二教学楼外侧',194,-81,35,27,7,14],
 ['双塘外侧',248,-54,44,31,7.8,20],['进校主路旁',286,-87,54,34,9,24],
 ['主路南坡',299,-35,31,18,8,12],['家属区西坡',253,-108,34,38,8,17],
 ['家属区楼间',309,-145,49,39,7,19],['家属区北侧',358,-192,57,20,8,16],
 ['家属区东侧',405,-166,56,31,7.5,20],['家属区南侧',368,-95,51,28,8,16]
]
const reserves=[[-148,-59,93,55],[94,-61,155,52],[161,-45,233,49],[-208,-114,-156,-62],[-46,-178,36,-124],[-205,-325,-85,-255],[-167,-271,-151,-207],[-60,-102,-34,-96],[90,-104,111,-87],[-177,-19,-149,19]]
function distance(x,z,a,b,u,v){
 const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
 return Math.hypot(x-a-t*dx,z-b-t*dz)
}
export const additions=[]
export function infill(canopies,tree){
 const paths=[]
 for(const {points,w,k} of roads)for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[u,v]=points[i];paths.push([a,b,u,v,w/2,k==='pave'&&w>=10])
 }
 const sight=places.map(([, ,x,z,u,v])=>{const t=Math.min(1,16/Math.hypot(u-x,v-z));return [x,z,x+(u-x)*t,z+(v-z)*t]})
 const grid=new Map(),key=(x,z)=>Math.floor(x/12)+256*Math.floor(z/12)
 function register(p){const k=key(...p);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(p)}
 canopies.forEach(register)
 let state=135763
 function random(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 function fits(x,z,h){
  const r=h*.48,k=key(x,z)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const [a,b,w] of grid.get(k+i+256*j)||[]){if((x-a)**2+(z-b)**2<(r+w+.35)**2)return false}
  if(reserves.some(([a,b,u,v])=>x>a-r&&x<u+r&&z>b-r&&z<v+r))return false
  if(buildings.some(o=>hit(o,x,z,r+1.6))||colliders.some(o=>hit(o,x,z,1.4)))return false
  if(sight.some(p=>distance(x,z,...p)<r+1.8)||lampPools.some(([a,b])=>Math.hypot(x-a,z-b)<r+1.4))return false
  for(const [a,b,u,v,w,apron] of paths){const pad=w+r+.55
   if(x<Math.min(a,u)-pad||x>Math.max(a,u)+pad||z<Math.min(b,v)-pad||z>Math.max(b,v)+pad)continue
   if(apron&&a===u){if(Math.abs(x-a)<pad&&z>Math.min(b,v)-r-.55&&z<Math.max(b,v)+r+.55)return false}else if(distance(x,z,a,b,u,v)<pad)return false
  }
  const y=ground(x,z)
  return [[1,0],[0,1],[-1,0],[0,-1]].every(([a,b])=>Math.abs(ground(x+a,z+b)-y)<.52)
 }
 for(const small of [false,true])for(const [zone,cx,cz,rx,rz,H,n] of zones){
  let count=additions.filter(t=>t.zone===zone).length
  for(let j=0;j<n*22&&count<n;j++){
   const a=random()*Math.PI*2,t=Math.sqrt(random()),x=cx+rx*t*Math.cos(a),z=cz+rz*t*Math.sin(a),h=small?3.9+random()*1.7:H*(.78+.38*random())
   if(!fits(x,z,h))continue
   const kind=small?[0,1,2,3][Math.floor(random()*4)]:[0,0,1,1,1,2,2,3][Math.floor(random()*8)],before=treeSpots.length
   tree(x,z,h,kind)
   if(treeSpots.length===before)continue
   register([x,z,.48*h]);additions.push({zone,x,z,h,kind});count++
  }
 }
 canopies.length=0
}

