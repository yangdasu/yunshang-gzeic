import * as T from 'three'
import {scene,camera,renderer,uni,mats,textures,V,col,clamp,smooth,lerp,rand,pick,sin,cos,sqrt,PI,abs,min,max,hypot,atan2,round,floor,tau,quad,box,pole,local,world,solid,hit,line,rect,wallSign,canvasTex,colliders,buildings,treeSpots,roads} from './engine.js'
import {ground} from './site.js'
const sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),materials={}
function part(parent,shape,c,x,y,z,w,h,d){
 let m=new T.Mesh(shape,materials[c]??=new T.MeshLambertMaterial({color:c}))
 m.scale.set(w,h,d);m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m
}
function orb(p,...args){return part(p,sphere,...args)}
function sq(p,...args){return part(p,cube,...args)}
function joint(p,x,y,z){
 let j=new T.Group();j.position.set(x,y,z);p.add(j);return j
}
const cream=0xfff4dc,skin=0xffc198,navy=0x223048,hair=0x382b34,leather=0x874326
export function student(style=0,simple=false){
 let group=new T.Group(),body=joint(group,0,.71,0),head=joint(body,0,.632,0),limbs=[]
 scene.add(group)
 let coat=[0xffad24,0x19a6a3,0xed737a,0x4368a7][style]
 orb(body,coat,0,.225,0,.277,.361,.201)
 orb(body,navy,0,-.024,0,.23,.117,.15)
 orb(body,cream,0,.422,0,.245,.076,.208)
 orb(body,coat,0,.391,.12,.274,.143,.176)
 orb(head,skin,0,.092,-.025,.305,.278,.268)
 orb(head,hair,0,.164,.039,.33,.281,.267)
 for(let s of [-1,1]){
  let a=joint(body,.281*s,.354,0),l=joint(body,.113*s,-.02,0)
  orb(a,coat,0,-.173,0,.092,.225,.105)
  orb(a,skin,0,-.408,-.025,.072,.091,.077)
  orb(l,navy,0,-.28,0,.102,.319,.114)
  orb(l,cream,0,-.586,-.054,.112,.105,.165)
  orb(l,navy,0,-.648,-.057,.113,.036,.171)
  limbs.push({a,l,s})
  orb(head,skin,s*.293,.053,0,.054,.076,.047)
  orb(head,hair,s*.274,.13,-.113,.045,.107,.074)
  orb(head,0x241c2e,s*.116,.08,-.273,.027,.047,.02)
  if(simple)continue
  orb(head,0xffffff,s*.116+.005,.094,-.291,.008,.012,.006)
  orb(head,0xff897e,s*.165,.016,-.25,.051,.024,.013)
  sq(body,leather,s*.148,.231,-.144,.046,.38,.051)
  let buckle=sq(body,0xd6a95b,s*.135,.172,.315,.035,.09,.029)
  if(style===2)orb(head,hair,s*.265,.32,.09,.14,.145,.13)
 }
 orb(head,0x8c4735,0,-.021,-.284,.037,.012,.014)
 for(let j=-2;j<3;j++)orb(head,hair,.097*j,.251+.017*(j%2),-.231+.011*j*j,.083,.082,.076)
 if(style!==2){
  orb(head,coat,0,.317,.018,.342,.177,.306)
  orb(head,coat,0,.299,-.196,.322,.043,.247)
  orb(head,cream,0,.488,.031,.034,.028,.032)
  if(!simple)orb(head,cream,0,.352,-.267,.061,.058,.011)
 }
 orb(body,navy,0,.183,.209,.248,.259,.121)
 sq(body,0x435771,0,.103,.286,.376,.185,.105)
 if(!simple){
  sq(body,0xbb603b,0,.211,.328,.362,.076,.031)
  sq(body,cream,0,.225,.353,.106,.043,.011)
  sq(body,leather,0,.35,.249,.16,.065,.025)
 }
 const drop=new T.Mesh(new T.PlaneGeometry(1.22,.8),mats.ao)
 drop.rotation.x=-PI/2;drop.position.y=.032;group.add(drop)
 let phase=0
 return {group,tick(dt,speed,t){
  phase+=dt*(speed>5?12:8)*min(1,speed)
  let swing=sin(phase)*min(1,speed)*(speed>5?.89:.59)
  for(let {a,l,s} of limbs){
   a.rotation.x=-swing*s*.93-.093;a.rotation.z=s*(.095+abs(swing)*.075)
   l.rotation.x=s*swing
  }
  body.position.y=.724+.078*abs(swing)+sin(t*2.5)*.009
  body.rotation.x=-abs(swing)*.16;head.rotation.y=sin(t*1.71)*.084
 }}
}
export function atmosphere(){
 let geo=new T.BufferGeometry(),p=new Float32Array(1500*3)
 for(let i=0;i<p.length;i+=3){p[i]=rand(-21,21);p[i+1]=rand(-16,16);p[i+2]=rand(-21,21)}
 geo.setAttribute('position',new T.BufferAttribute(p,3))
 const tex=canvasTex(64,64,g=>{g.fillStyle='white';g.beginPath();g.arc(32,32,29,0,tau);g.fill()})
 const snow=new T.Points(geo,new T.PointsMaterial({color:0xffffff,size:.104,transparent:true,opacity:.83,map:tex,depthWrite:false}))
 const rainGeo=new T.BufferGeometry(),drops=new Float32Array(3000*3)
 rainGeo.setAttribute('position',new T.BufferAttribute(drops,3))
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xd8f0fa,transparent:true,opacity:.39,depthWrite:false}))
 snow.frustumCulled=rain.frustumCulled=false;scene.add(rain,snow)
 let birds=[]
 for(let i=0;i<13;i++){
  let a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,0,0,-.24,0,0,.27,0,0,.27,0,0,-.24,1,0,0],3))
  let m=new T.Mesh(a,new T.MeshBasicMaterial({color:0x334254,side:T.DoubleSide}))
  scene.add(m);birds.push(m)
 }
 return (dt,t,weather,show=true)=>{
  birds.forEach(m=>m.visible=show);if(!show){snow.visible=rain.visible=false;return}
  for(let i=0;i<birds.length;i++){
   let a=t*.069+i*.045,j=i%5,m=birds[i];m.position.set(115*cos(a)+j*4,37+j*1.31+sin(t+i)*1.53,78*sin(a)-61+j*3.6);m.rotation.y=-a;m.rotation.z=sin(t+i)*.16
   let b=m.geometry.attributes.position;b.array[1]=b.array[16]=sin(t*4.3+i)*.48+.12;b.needsUpdate=true
  }
  rain.visible=weather===1;snow.visible=weather===2
  if(!weather)return
  let fall=weather===1?17:2.7
  for(let i=0;i<p.length;i+=3){
   p[i+1]-=fall*dt;p[i]+=(weather===1?3:sin(t+i)*1.1)*dt
   if(p[i+1]<-16){p[i+1]+=32;p[i]=rand(-21,21)}
   if(weather===1){
    let j=i*2
    drops[j]=p[i];drops[j+1]=p[i+1];drops[j+2]=p[i+2];drops[j+3]=p[i]-.067;drops[j+4]=p[i+1]+.38;drops[j+5]=p[i+2]
   }
  }
  rain.position.copy(camera.position);snow.position.copy(camera.position)
  geo.attributes.position.needsUpdate=true;rainGeo.attributes.position.needsUpdate=true
 }
}
