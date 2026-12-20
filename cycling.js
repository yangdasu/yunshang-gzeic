import {scene,clamp,cos,sin,atan2,PI} from './engine.js'
import {floorAt,blocked} from './motion.js'
import {dormStep} from './site.js'
import {scooter} from './scooters.js'
import yellow from './assets/ride1.webp'
import blue from './assets/ride2.webp'
const $=id=>document.getElementById(id)
// Sample both axles and the centre at every substep. Water, steep drops and stairs are off limits.
export function clearance(x,z,y,yaw,hub){
 const dx=cos(yaw)*hub,dz=sin(yaw)*hub
 const heights=[]
 for(const offset of [0,1,-1]){
  const a=x+dx*offset,b=z+dz*offset
  if(blocked(a,b,offset?.218:.305)||dormStep(a,b)!==null||
    (a>-191.1&&a< -186.39&&b> -99&&b< -85.12)||
    (a> -166&&a< -138&&b> -271&&b< -209&&y>16&&Math.abs(a+158)<4))return null
  const h=floorAt(a,b,y)
  if(h===null||Math.abs(h-y)>(offset?.34:.21))return null
  heights.push(h)
 }
 const [center,front,rear]=heights
 if(Math.abs(front-rear)>.48)return null
 return {x,z,y:center,base:(front+rear)*.5,slope:atan2(front-rear,2*hub)}
}
export function cycling(p,notify){
 $('yellowBike').src=yellow;$('blueBike').src=blue
 let bike=null,speed=0,steering=0,lastYaw=0,lastBlock=-5000
 const speedLabel=$('kmh')
 function showSpeed(n){
  if(speedLabel.textContent!==String(n))speedLabel.textContent=n
 }
 function stop(){
  speed=steering=0;lastYaw=p.yaw;showSpeed(0)
  bike?.update(0,0,0,1)
 }
 function mount(next){
  const spot=next&&clearance(p.x,p.z,p.y,p.yaw,next.hub)
  if(next&&!spot)return false
  if(bike)scene.remove(bike.group)
  bike=next
  if(bike){scene.add(bike.group);bike.group.visible=false}
  stop()
  $('rideLabel').textContent=bike?bike.group.name:'载具'
  $('rideBtn').dataset.bike=bike?bike.group.name:''
  $('land').firstChild.nodeValue=bike?'返回骑行':'返回步行'
  return true
 }
 function move(dt,a,b,fast){
  const old=lastYaw,delta=p.yaw-old+clamp(b,-1,1)*dt*1.95
  p.yaw=old
  const turns=Math.max(1,Math.ceil(Math.abs(delta)/.12))
  for(let j=0;j<turns;j++){
   const heading=p.yaw+delta/turns
   if(!clearance(p.x,p.z,p.y,heading,bike.hub))break
   p.yaw=heading
  }
  steering=-clamp((p.yaw-old)/Math.max(.001,dt*2),-1,1);lastYaw=p.yaw
  const goal=clamp(a,-1,1)*(a<0?2.5:fast?16:10)
  speed+=(goal-speed)*(1-Math.exp(-dt*(Math.abs(goal)>Math.abs(speed)&&goal*speed>=0?4:12)))
  if(Math.abs(speed)<.015)speed=0
  const steps=Math.ceil(Math.abs(speed*dt)/.14),dx=cos(p.yaw),dz=sin(p.yaw)
  let distance=0
  for(let j=0;j<steps;j++){
   const step=speed*dt/steps,spot=clearance(p.x+dx*step,p.z+dz*step,p.y,p.yaw,bike.hub)
   if(!spot){
    speed=0
    if(performance.now()-lastBlock>4200){
     lastBlock=performance.now()
     notify('前方不适合骑行，请绕行或按 V 下车')
    }
    break
   }
   p.x=spot.x;p.y=spot.y;p.z=spot.z;distance+=step
  }
  const kmh=Math.round(Math.abs(distance)*3.6/Math.max(.001,dt))
  showSpeed(kmh);bike.update(distance,kmh,steering,dt)
  return Math.abs(speed)
 }
 function pose(actor,first,visible,dt,clock){
  const sample=clearance(p.x,p.z,p.y,lastYaw,bike.hub)
  const body=bike.group
  body.visible=visible;bike.hands.visible=first
  if(first)bike.jacket.color.setHex(actor.sleeve)
  body.position.set(p.x,(sample?.base??p.y)+.005,p.z)
  body.rotation.set(sample?.slope??0,-lastYaw-PI/2,0,'YXZ')
  actor.group.position.copy(body.position);actor.group.quaternion.copy(body.quaternion)
  actor.group.visible=visible&&!first
  if(actor.group.visible)actor.tick(dt,0,clock,bike)
  return body
 }
 return {mount,stop,move,pose,load:scooter,get bike(){return bike}}
}
