import * as T from 'three'
import chains from './boundary.json'
import {section,local,quad,box,solid,mats,canvasTex,clamp} from './engine.js'
import {ground} from './site.js'

const segments=chains.flatMap(chain=>chain.slice(1).map(([u,v],i)=>{
 const [x,z]=chain[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
 return {x,z,dx,dz,len,first:i===0,last:i===chain.length-2}
}))

export function nearWall(a,b,r=.85){
 for(const {x,z,dx,dz,len} of segments){
  const u=a-x,v=b-z
  if(Math.abs(u)>Math.abs(dx)+r||Math.abs(v)>Math.abs(dz)+r)continue
  const t=clamp((u*dx+v*dz)/(len*len))
  if((u-t*dx)**2+(v-t*dz)**2<r*r)return true
 }
 return false
}
function material(name,w,h,draw,cut=false){
 const map=canvasTex(w,h,draw)
 map.wrapS=map.wrapT=T.RepeatWrapping
 mats[name]=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:cut?.32:0})
}
export function perimeter(){
 section('Campus_perimeter')
 material('fieldstone',512,256,g=>{
  g.fillStyle='#786f63';g.fillRect(0,0,512,256)
  const stone=['#b7b1a3','#9e9e93','#c2b9a7','#a9a596','#b1aaa0']
  for(let j=0;j<4;j++)for(let i=-1;i<4;i++){
   const x=i*128+j%2*64,y=j*64
   g.fillStyle=stone[(j*7+(i+4)%4*3)%5];g.fillRect(x+2,y+2,125,61)
   g.fillStyle='#ffffff47';g.fillRect(x+2,y+2,125,3)
   g.fillStyle='#392f231c';g.fillRect(x+2,y+58,125,5)
  }
 })
 material('greenRail',512,256,g=>{
  g.fillStyle='#164c49'
  for(let i=0;i<16;i++){
   const x=16+32*i
   g.fillRect(x-3,4,7,252);g.fillStyle='#50857a';g.fillRect(x-3,4,2,243)
   g.fillStyle='#164c49';g.beginPath();g.moveTo(x,0);g.lineTo(x-6,12);g.lineTo(x+6,12);g.fill()
   if(i%2===0){
    g.strokeStyle='#27625c';g.lineWidth=4;g.beginPath()
    g.moveTo(x,45);g.lineTo(x+16,28);g.lineTo(x+32,45);g.lineTo(x+16,62);g.closePath();g.stroke()
   }
  }
  for(const y of [17,69,238])g.fillRect(0,y,512,6)
 },true)
 const iron=0x225653
 for(const {x,z,dx,dz,len,first,last} of segments){
  const n=Math.ceil(len/3.35),step=len/n,angle=Math.atan2(dz,dx)
  const sample=t=>ground(x+dx*t/n,z+dz*t/n)
  // Smooth the cap across short grade variations, stepping down with the bank.
  const top=i=>Math.max(sample(i),.5*(sample(Math.max(0,i-.28))+sample(Math.min(n,i+.28))))
  local(x,0,z,angle,()=>{
   let h=top(0)
   for(let i=0;i<=n;i++){
    const a=i*step,end=(first&&i===0)||(last&&i===n),pier=i%3===0||i===n
    if(i===n&&!last)break
    if(pier){
     const w=end?.52:.385
     box(a,h-.36,0,w,2.54,w,0xcab598,'wall')
     box(a,h-.4,0,w+.052,1.03,w+.052,0x948c80)
     box(a,h+2.125,0,w+.05,.09,w+.05,0x785b4d)
     box(a,h+2.215,0,w+.114,.1,w+.114,0xdacdb6)
    }else box(a,h+.49,0,.095,1.64,.095,iron)
    if(i===n)break
    const b=a+step,H=top(i+1),m=sample(i+.5)
    const high=Math.max(h,H,m),low=Math.min(h,H,m)
    const masonry=(z<-248||x< -230||Math.abs(H-h)>1.25)
    const cap=masonry?1.64:.51
    const foot=Math.min(-.92,low-high-.54)
    function strip(left,right,l,r){
     const p=(t,k,d)=>[t,(t===a?h:H)+k,d]
     return [p(a,left,l),p(b,left,l),p(b,right,r),p(a,right,r)]
    }
    for(const side of [-1,1]){
     const d=side*.166
     quad(...strip(foot,cap,d,d),0xffffff,'fieldstone',step/2,(cap-foot),.54)
     quad(...strip(cap,cap+.105,side*.19,side*.19),0xadab9e)
    }
    quad(...strip(cap+.105,cap+.105,-.19,.19),0xd5cebc)
    if(!masonry)quad(...strip(.59,2.08,0,0),0xffffff,'greenRail',1,1,.77)
    for(const s of [-1,1])quad(...strip(1.935,2.01,s*.043,s*.043),iron)
    quad(...strip(2.01,2.01,-.043,.043),0x386c63)
    if(masonry)quad(...strip(1.72,1.99,0,0),iron)
    solid((a+b)/2,low-.35,0,step+.04,high-low+2.6,.38,false)
    h=H
   }
  })
 }
}
