import * as T from 'three'
import {scene,camera,renderer,uni,mats,textures,V,col,clamp,smooth,lerp,rand,pick,sin,cos,sqrt,PI,abs,min,max,hypot,atan2,round,floor,tau,quad,box,pole,local,world,solid,hit,line,rect,wallSign,canvasTex,colliders,buildings,treeSpots,roads} from './engine.js'
import {shadow} from './site.js'
function pitch(){
 const map=canvasTex(4096,2560,(g,W,H)=>{
  g.scale(W/172,H/107);g.translate(86,57.5)
  g.fillStyle='#c35e4b';g.fillRect(-87,-61,174,112)
  const stroke=(x,y,w,h,c='#fffce9')=>{g.strokeStyle=c;g.strokeRect(x,y,w,h)}
  function arc(x,y,r,a=0,b=tau){g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
  g.lineWidth=.083
  g.strokeStyle='#fee9d7'
  function track(r,fill=false){
   g.beginPath();g.arc(43,1,r,-PI/2,PI/2);g.arc(-43,1,r,PI/2,1.5*PI);g.closePath()
   if(fill){g.fillStyle='#c96750';g.fill()}else g.stroke()
  }
  track(39.5,true)
  for(let j=0;j<=8;j++)track(35.1+j*1.02)
  for(let i=0;i<8;i++){
   g.fillStyle='white';g.font='bold 0.85px Arial';g.fillText(1+i,-43,36.82+i*1.02)
   g.fillRect(-42,36.1+i*1.02,.08,1.2)
   g.fillRect(-40+i*6.5,-34.1-i*1.02,.075,1.2)
   for(let j=0;j<8;j++)g.fillRect(-42+j*12,36.42+i*1.02,.06,.69)
  }
  for(let i=0;i<21;i++){
   g.fillStyle=i%2?'#70a439':'#95b446';g.fillRect(-52.5+i*5,-33,5.04,68)
  }
  g.lineWidth=.158;stroke(-52.5,-33,105,68)
  g.fillStyle='#fffce9';g.fillRect(-.073,-33,.146,68);arc(0,1,9.15);arc(0,1,.16)
  for(let s of [-1,1]){
   g.save();g.scale(s,1)
   stroke(36,-19.16,16.5,40.32);stroke(47,-8.16,5.5,18.32)
   arc(41.5,1,.18);arc(41.5,1,PI*0+9.15,PI-.918,PI+.918)
   arc(52.5,-33,1,PI/2,PI);arc(52.5,35,1,PI,PI*1.5)
   g.restore()
  }
  g.lineWidth=.077
  for(let i=0;i<7;i++){
   const x=-51+i*17
   stroke(x-7.5,-56,15,12,'#f1d0b7')
   stroke(x-2.45,-56,4.9,5.8,'#f1d0b7');arc(x,-50.2,1.8)
   arc(x,-54.43,6.72,0,PI)
  }
  speckle(g,W,H)
 })
 mats.field=new T.MeshLambertMaterial({map})
 rect(0,.13,0,172,107,0xffffff,'field',1,1)
 for(let s of [-1,1])local(s*52.5,0,5,s*PI/2,()=>{
  for(let a of [-1,1]){
   pole(3.66*a,.13,0,.068,2.44,0xffffff)
   box(3.66*a,.13,-.99,.07,.07,2,0xffffff)
  }
  box(0,2.54,0,7.41,.092,.092,0xffffff)
  for(let i=0;i<=26;i++){
   let x=i*7.32/26-3.66
   quad([x,.14,-2],[x+.022,.14,-2],[x+.022,2.55,0],[x,2.55,0],0xfffdf0)
  }
  for(let i=1;i<11;i++)box(0,.13+2.42*i/11,-2+2*i/11,7.32,.022,.022,0xfffdf0)
 })
 for(let x=-51;x<=51;x+=17){
  const c=0xd8ddd2
  pole(x,.13,-52.63,.091,3.46,0x98b2a2)
  box(x,3.36,-51.74,.15,.17,1.78,0x679481)
  box(x,3.02,-50.83,1.82,1.11,.065,c)
  for(let s of [-1,1])box(x+.295*s,3.19,-50.785,.041,.45,.035,0xb44a32)
  for(let h of [3.19,3.64])box(x,h,-50.785,.63,.035,.035,0xb44a32)
  for(let j=0;j<16;j++){
   const p=(i,y,r)=>[x+r*cos(i*PI/8),y,-50.48+r*sin(i*PI/8)]
   quad(p(j,3.16,.238),p(j+1,3.16,.238),p(j+1,3.22,.238),p(j,3.22,.238),0xd8541f)
   quad(p(j,3.16,.235),p(j+.16,3.16,.235),p(j+1.16,2.81,.146),p(j+1,2.81,.146),0xf2efdb)
  }
  solid(x,0,-52.63,.24,3,.24,false)
 }
 for(let x of [-77,77])for(let z of [-49,49])local(x,0,z,z>0?PI:0,()=>{
  pole(0,0,0,.25,19,0x99a3ac,.12);pole(0,0,0,.41,1.21,0x808c96,.34)
  box(0,18.71,0,3.32,1.8,.19,0x364550)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)box((i-2)*.65,18.8+j*.56,.16,.51,.46,.14,0xfff6de,'lit')
 })
}
function speckle(g,W,H){
 let im=g.getImageData(0,0,W,H),a=im.data
 let s=1
 for(let j=0;j<a.length;j+=4){
  s=(s*16807)%2147483647
  const z=(s/2147483647-.5)*27
  a[j]+=z;a[j+1]+=z;a[j+2]+=z
 }
 g.putImageData(im,0,0)
}
function courts(){
 mats.backboard=new T.MeshBasicMaterial({color:0x96c6d8,opacity:.34,transparent:true,depthWrite:false,side:T.DoubleSide})
 let map=canvasTex(1536,3072,(g,W,H)=>{
  g.scale(W/48,H/102);g.translate(24,51)
  g.fillStyle='#d27965';g.fillRect(-24,-51,48,102)
  for(let x of [-13.5,4.5])for(let z of [-32,0,32]){
   g.save();g.translate(x,z)
   g.fillStyle='#429982';g.fillRect(-8.86,-15.1,17.72,30.2)
   g.lineWidth=.088;g.strokeStyle='#fff8de';g.strokeRect(-7.5,-14,15,28)
   function arc(x,y,r,a=0,b=tau,fill=false){
    g.beginPath();g.arc(x,y,r,a,b);if(fill)g.fill();g.stroke()
   }
   g.fillStyle='#ce745a';arc(0,0,1.8,0,tau,true)
   g.fillStyle='white';g.fillRect(-7.5,-.05,15,.1)
   for(let s of [-1,1]){
    g.save();g.scale(1,s);g.fillStyle='#ae574a';g.fillRect(-2.45,8.2,4.9,5.8);g.strokeRect(-2.45,8.2,4.9,5.8)
    arc(0,8.2,1.8);arc(0,12.42,6.75,PI,tau);arc(0,12.42,1.25,PI,tau)
    for(let i of [-1,1])g.fillRect(i*6.75,12.42,.08,1.58)
    g.restore()
   }
   g.restore()
  }
  for(let z of [-34,-11,12,35]){
   g.fillStyle='#349687';g.fillRect(16,z-8,6.8,16)
   g.strokeStyle='white';g.lineWidth=.095;g.strokeRect(16.3,z-6.7,6.1,13.4)
   g.fillStyle='#fff8ed';g.fillRect(16.3,z,6.1,.13)
  }
  speckle(g,W,H)
 })
 mats.sport=new T.MeshLambertMaterial({map})
 rect(-119,.128,0,48,102,0xffffff,'sport',1,1)
 for(let x of [-132.5,-114.5])for(let z of [-32,0,32])for(let s of [-1,1])local(x,0,z+14*s,s===1?PI:0,()=>{
  const c=0x51a641
  box(0,.09,-1.02,.45,3.49,.46,c)
  box(0,3.32,0,.28,.26,2.28,c)
  box(0,2.99,1.21,1.83,1.11,.056,0xd6eff6,'backboard')
  for(let j of [-1,1]){
   box(.884*j,2.99,1.26,.058,1.12,.04,c)
   box(.303*j,3.18,1.26,.038,.47,.04,0xffffff)
  }
  box(0,3.63,1.26,.62,.042,.04,0xffffff)
  box(0,3.17,1.26,.62,.042,.04,0xffffff)
  for(let y of [3,4.1])box(0,y,1.26,1.82,.058,.056,0xffffff)
  for(let s of [-1,1]){
   box(.88*s,3.01,1.27,.048,1.09,.06,0xffffff)
   quad([-.07,3.58,-.86],[.06,3.58,-.86],[s*.87,4.12,1.18],[s*.79,4.07,1.18],c)
  }
  for(let j=0;j<18;j++){
   let a=j*tau/18,b=(j+1)*tau/18
   let p=(t,y,r)=>[sin(t)*r,y,1.57+cos(t)*r]
   quad(p(a,3.15,.246),p(b,3.15,.246),p(b,3.21,.246),p(a,3.21,.246),0xff4a16)
   quad(p(a,3.15,.24),p(a+.075,3.15,.24),p(b+.075,2.86,.14),p(b,2.86,.14),0xffffff)
  }
  solid(0,0,-1,.5,3,.5,false)
 })
 for(let i=0;i<4;i++)box(-144-i*.62,0,0,.64,.32*(i+1),82,0xc5c9c6,'wall')
}
export function sports(){pitch();local(0,1.87,0,0,()=>courts())}
