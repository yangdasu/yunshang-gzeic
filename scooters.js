// 云上贵财 v0.1.7 (5fe1ee53), original four-part vehicle meshes in metres.
import * as T from 'three'
import yellow from './assets/yellow.ride'
import blue from './assets/blue.ride'
import badge from './assets/badge.png'
const {Vector3:Vec,Mesh,Group,MeshStandardMaterial:Paint}=T
const cache=[]
export function scooter(id){
 return cache[id]??=load(id).catch(e=>{cache[id]=null;throw e})
}
async function load(id){
 const gold=id===1, radius=gold?.1914:.19, hub=gold?.5302:.52
 const binary=atob(gold?yellow:blue)
 const bytes=new Uint8Array(binary.length)
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i)
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
 const buffer=await new Response(stream).arrayBuffer(),data=new DataView(buffer)
 const group=new Group(),fork=new Group(),bars=new Group(),hands=new Group(),wheels=[],grips=[]
 group.name=gold?'小黄':'小蓝'
 fork.position.set(0,radius,-hub);bars.position.copy(fork.position).negate()
 group.add(fork);fork.add(bars);bars.add(hands)
 const paint=new Paint({vertexColors:true,roughness:.53,metalness:.13,side:T.DoubleSide})
 let offset=0
 const linear=Uint8Array.from({length:256},(_,i)=>Math.round(255*(i/255)**2.2))
 for(let j=0;j<4;j++){
  const count=data.getUint32(offset,true),indices=data.getUint32(offset+4,true)
  offset+=8
  const coords=new Float32Array(count*3),normals=new Int8Array(count*3),colors=new Uint8Array(count*3)
  for(let i=0;i<count;i++,offset+=12)for(let k=0;k<3;k++){
   coords[3*i+k]=data.getInt16(offset+k*2,true)/20000
   normals[3*i+k]=data.getInt8(offset+6+k)
   colors[3*i+k]=linear[data.getUint8(offset+9+k)]
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(coords,3))
  geo.setAttribute('normal',new T.BufferAttribute(normals,3,true))
  geo.setAttribute('color',new T.BufferAttribute(colors,3,true))
  geo.setIndex(new T.BufferAttribute(new Uint32Array(buffer,offset,indices).slice(),1));offset+=indices*4
  const part=new Mesh(geo,paint)
  part.receiveShadow=true
  if(j===1||j===2){
   const z=j===1?-hub:hub
   geo.translate(0,-radius,-z);part.position.set(0,radius,z);wheels.push(part)
  }
  ;(j===1||j===3?bars:group).add(part)
 }
 if(offset!==buffer.byteLength)throw Error('载具数据不完整')
 const mark=new Image();mark.src=badge;await mark.decode()
 const label=document.createElement('canvas');label.width=label.height=384
 const ctx=label.getContext('2d')
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(192,142,134,0,2*Math.PI);ctx.fill()
 ctx.drawImage(mark,69,19,246,246)
 ctx.fillStyle=gold?'#143641':'#fff';ctx.font='bold 70px Arial';ctx.textAlign='center';ctx.fillText('GZEIC',192,353)
 const sticker=new T.CanvasTexture(label);sticker.colorSpace=T.SRGBColorSpace
 const decal=new T.MeshLambertMaterial({map:sticker,transparent:true,depthWrite:false})
 for(const sign of [-1,1]){
  const plate=new Mesh(new T.PlaneGeometry(.168,.168),decal)
  plate.position.set((gold?.09:.138)*sign,gold?.416:.46,gold?.21:.265)
  plate.rotation.y=sign*Math.PI/2;group.add(plate)
 }
 const axis=new Vec(0,1,gold?.41:.35).normalize()
 const glove=new Paint({color:0x222e38,roughness:.85}),stripe=new Paint({color:gold?0xffc632:0x40c4ff})
 const jacket=new Paint({color:0xffffff,roughness:.85})
 const sleeves=[],anchors=[],up=new Vec(0,1,0),v=new Vec(),inverse=new T.Quaternion()
 const sphere=new T.SphereGeometry(1,14,10)
 for(const side of [-1,1]){
  const grip=gold?new Vec(side*.238,.957,-.139):new Vec(side*.25,.878,-.218)
  anchors.push(grip);grips.push(grip.clone())
  function oval(x,y,z,w,h,d,mat=glove){
   const m=new Mesh(sphere,mat)
   m.position.copy(grip).add(new Vec(x*side,y,z));m.scale.set(w,h,d);hands.add(m);return m
  }
  oval(0,.023,.012,.047,.031,.048)
  for(let j=0;j<4;j++)oval((j-1.5)*.021,.01,-.021,.012,.029,.017)
  oval(-.038,0,.016,.016,.022,.039)
  oval(.018,.02,.076,.044,.037,.062).rotation.y=side*.26
  oval(.014,.021,.066,.046,.039,.011,stripe)
  const arm=new Mesh(new T.CylinderGeometry(.073,.042,1,18),jacket)
  sleeves.push(arm);hands.add(arm)
 }
 const face=document.createElement('canvas');face.width=384;face.height=192
 const pen=face.getContext('2d'),texture=new T.CanvasTexture(face)
 texture.colorSpace=T.SRGBColorSpace
 const dial=new Mesh(new T.PlaneGeometry(.16,.08),new T.MeshBasicMaterial({map:texture,toneMapped:false}))
 dial.position.set(0,gold?1.008:.932,gold?-.209:-.273);dial.rotation.x=-.92
 const base=new Mesh(new T.BoxGeometry(.17,.09,.035),glove)
 base.position.z=-.019;dial.add(base);bars.add(dial)
 let last=-1,turn=0
 function update(distance,speed,steer,dt){
  for(const wheel of wheels)wheel.rotation.x-=distance/radius
  turn=T.MathUtils.damp(turn,.425*steer,12,dt)
  fork.quaternion.setFromAxisAngle(axis,turn);inverse.copy(fork.quaternion).invert()
  anchors.forEach((point,i)=>{
   grips[i].copy(point).sub(fork.position).applyQuaternion(fork.quaternion).add(fork.position)
   const arm=sleeves[i],sign=i?1:-1
   arm.position.copy(point).add(v.set(sign*.014,.021,.069))
   v.set(sign*.36,1.05,.4).sub(fork.position).applyQuaternion(inverse).add(fork.position).sub(arm.position)
   arm.position.addScaledVector(v,.5);arm.scale.y=v.length();arm.quaternion.setFromUnitVectors(up,v.normalize())
  })
  if(last===speed)return
  last=speed
  pen.fillStyle='#08191f';pen.fillRect(0,0,384,192)
  pen.fillStyle='#fff';pen.font='bold 137px Arial';pen.textAlign='right';pen.fillText(speed,214,137)
  pen.fillStyle=gold?'#ffd743':'#67dfff';pen.font='bold 40px Arial';pen.fillText('km/h',341,134)
  for(let j=0;j<24;j++){pen.globalAlpha=j<speed*.4?1:.18;pen.fillRect(25+j*14,158,10,13)}
  pen.globalAlpha=1;texture.needsUpdate=true
 }
 hands.visible=false;update(0,0,0,1)
 return {group,hub,grips,hands,jacket,update}
}
