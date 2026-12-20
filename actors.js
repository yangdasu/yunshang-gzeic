import * as T from 'three'
import {scene,camera,canvasTex,rand,sin,cos,PI,tau} from './engine.js'
import {roles,makeFrog,makeAnimal} from './guicai-roles.js'
export {roles,prepareRoles} from './guicai-roles.js'

export function mascot(style){
 const group=new T.Group(),drop=shadow()
 const model=style===0?makeFrog():makeAnimal(style)
 group.name=roles[style]
 const rig=new T.Group()
 rig.scale.setScalar(.84)
 rig.add(model.root)
 group.add(rig,drop)
 scene.add(group)
 // The campus shadow atlas is static. Use the moving contact shadow for the rider.
 model.root.traverse(obj=>{obj.castShadow=false})
 function tick(dt,speed,t,bike=null,phase=0,run=false){
  const rise=speed>0?Math.abs(sin(phase))*.014:0
  const riding=bike?(bike.hub>.525?1:2):0
  model.animate(phase,speed>0?(run?1.18:1):0,t,dt,riding,bike?.grips,rise/.84)
  drop.scale.set(bike?.84:1.2,bike?2.55:1.26,1)
 }
 tick(1,0,0)
 return {group,rig,tick,sleeve:[0xffce37,0xce9f52,0xffce18][style]}
}

function shadow(){
 const shade=canvasTex(128,128,g=>{
  const gradient=g.createRadialGradient(64,64,0,64,64,64)
  gradient.addColorStop(0,'rgba(18,24,29,.57)');gradient.addColorStop(1,'rgba(18,24,29,0)')
  g.fillStyle=gradient;g.fillRect(0,0,128,128)
 })
 const drop=new T.Mesh(new T.PlaneGeometry(1.22,.8),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}))
 drop.rotation.x=-PI/2;drop.position.y=.05;return drop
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
