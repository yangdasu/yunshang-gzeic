// Walking branches of yunshang-guicai v0.1.7 game.js (5fe1ee53), Ey/Sb/B5.
// Guicai measures camera heading clockwise from -Z. Kaili saves it from +X,
// with the opposite pitch sign and one world unit per metre.
import {move,blocked} from './motion.js'
import {ground} from './site.js'
const {sin,cos,hypot,PI}=Math
export function pedestrian(p){
 let rotation=0,phase=0,running=false
 function align(){rotation=-p.yaw-PI/2}
 function update(seconds,right,forward,keys,fast,controls){
  let heading=p.yaw+PI/2
  heading+=(keys.has("ArrowRight")-keys.has("ArrowLeft"))*seconds*1.85*controls.sensitivity
  const speed=(fast?9.15:3.34)*1.2,length=hypot(right,forward),step=seconds*speed/Math.max(1,length)
  const dx=(right*cos(heading)+forward*sin(heading))*step,dz=(right*sin(heading)-forward*cos(heading))*step
  p.yaw=heading-PI/2
  const x=p.x,z=p.z
  if(length>.001)move(p,dx,dz)
  const distance=hypot(p.x-x,p.z-z)
  if(length>.01){
   const toward=Math.atan2(-dx,-dz)
   rotation+=Math.atan2(sin(toward-rotation),cos(toward-rotation))*Math.min(1,seconds*16)
  }
  phase+=distance*(fast?1.55:2.85)
  running=fast&&distance>0
  return distance/Math.max(seconds,.00001)
 }
 function pose(actor,camera,dt,clock,speed,first,visible,dist){
  const obj=actor.group,{x,y,z,pitch}=p,heading=p.yaw+PI/2
  obj.position.set(x,y+(speed>0?Math.abs(sin(phase))*.014:0),z)
  obj.rotation.set(0,rotation,0,'YXZ')
  actor.tick(dt,speed,clock,null,phase,running)
  let reach=first?0:dist
  for(let j=.19;j<=reach;j+=.085){
   const a=x-sin(heading)*j,b=z+cos(heading)*j
   // The windows project past the building footprint opposite the west stairs.
   if(blocked(a,b,.095)||(a< -64.68&&a> -66&&b> -123.5&&b< -76.5)){reach=j-.08;break}
  }
  const third=reach>=2.26
  const height=third?Math.max(.52,Math.min(1.73,reach*.35)-reach*Math.tan(pitch)):1.62
  if(!third)reach=0
  const a=x-sin(heading)*reach,b=z+cos(heading)*reach
  camera.position.set(a,Math.max(ground(a,b)+.52,y+Math.min(height,5)),b)
  camera.rotation.set(pitch,-heading,0,'YXZ')
  obj.visible=visible&&third
 }
 return {align,update,pose}
}

export function bindStick(stick,joy,enabled){
 const knob=stick.querySelector('span')
 let id=null,touch=false
 function finish(event){
  if(id===null||event&&event.pointerId!==id)return
  const previous=id
  id=null;touch=false;joy[0]=joy[1]=0;knob.style.transform=''
  if(stick.hasPointerCapture(previous))stick.releasePointerCapture(previous)
 }
 function drag(event){
  if(event.pointerId!==id)return
  if(event.pointerType==='mouse'&&!event.buttons){finish(event);return}
  const bounds=stick.getBoundingClientRect()
  const x=event.clientX-bounds.x-bounds.width/2,y=event.clientY-bounds.y-bounds.height/2,radius=Math.max(33,hypot(x,y))
  joy[0]=x/radius
  joy[1]=-y/radius
  const travel=(stick.clientWidth-knob.offsetWidth)/2
  knob.style.transform="translate("+joy[0]*travel+"px,"+-joy[1]*travel+"px)"
 }
 stick.onpointerdown=event=>{
  if(id!==null||!enabled())return
  if(event.pointerType!=='mouse')event.preventDefault()
  stick.setPointerCapture(event.pointerId)
  id=event.pointerId;touch=event.pointerType==='touch';drag(event)
 }
 stick.onpointermove=drag
 stick.onlostpointercapture=finish
 for(const type of ['pointerup','pointercancel'])addEventListener(type,finish,true)
 for(const type of ['touchend','touchcancel'])addEventListener(type,event=>{
  if(touch&&!event.touches.length)finish()
 },{capture:true,passive:true})
 return finish
}
