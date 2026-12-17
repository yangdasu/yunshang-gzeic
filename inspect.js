import {OrthographicCamera,Vector3} from 'three'
import {scene,renderer,resize,climate,clamp} from './engine.js'
import {ground} from './site.js'

// Roof anchors use the campus coordinates and elevations of the individual buildings.
const roofs=[
 ['第一二食堂',-5,27,-154],['图书馆',-183,26,-100],
 ['第一教学楼',130,13,-7],['第二教学楼',197,19,-111],
 ['第三教学楼',-108,25,-102],['第四教学楼',-213,24,1],
 ['二食堂',207,12,-198],['家属区',343,12,-155],
 ...[[-12,17,-83],[63,18,-83],[126,16,-103],[171,21,-144],[-19,29,-110],[29,29,-110],
     [159,32,-206],[104,34,-207],[-125,39,-296],[-174,39,-298]].map((p,i)=>[(i+1)+'栋宿舍',...p])
]
export function terrainView(){
 const camera=new OrthographicCamera(-1,1,1,-1,.1,2100)
 const view=renderer.domElement, touches=new Map()
 const [minus,scale,plus]=document.querySelector('#vzoom').children
 let active=false,pending=0,unit=1,x=160,y=0,z=-100,zoom=1,yaw=0,tilt=0
 const layer=document.querySelector('#terrainNames'),toggle=document.querySelector('#vnames')
 const labels=roofs.map(([name,x,y,z])=>{
  const el=document.createElement('span')
  el.textContent=name;layer.append(el)
  return {el,pos:new Vector3(x,y,z),half:Math.ceil(name.length*6+8)}
 })
 function projectNames(){
  if(layer.hidden)return
  const taken=[],point=new Vector3()
  for(const {el,pos,half} of labels){
   point.copy(pos).project(camera)
   const u=Math.round((point.x+1)*innerWidth/2),v=Math.round((1-point.y)*innerHeight/2)
   el.hidden=Math.abs(point.z)>1||u<half+3||u>innerWidth-half-3||v<34||v>innerHeight-106||
    taken.some(([a,b,w])=>Math.abs(a-u)<w+half+4&&Math.abs(b-v)<33)
   if(el.hidden)continue
   el.style.left=u+'px';el.style.top=v+'px';taken.push([u,v,half])
  }
 }
 function setLabels(on){
  layer.hidden=!on;toggle.setAttribute('aria-pressed',String(on))
  if(on)update()
 }
 toggle.onclick=()=>setLabels(layer.hidden)
 // Handle touch directly after a drag, even when the browser suppresses click.
 toggle.addEventListener('touchend',e=>{
  e.preventDefault()
  const t=e.changedTouches[0]
  if(document.elementFromPoint(t.clientX,t.clientY)===toggle)toggle.click()
 },{passive:false})
 function draw(){
  pending=0
  // Orient directly so a vertical camera still has a definite heading.
  camera.rotation.set(tilt-Math.PI/2,yaw,0,'YXZ')
  camera.position.set(0,0,950).applyQuaternion(camera.quaternion)
  camera.position.x+=x;camera.position.y+=y;camera.position.z+=z
  camera.zoom=zoom
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  projectNames()
 }
 function update(){
  x=clamp(x,-270,590);z=clamp(z,-350,150)
  scale.textContent=Math.round(zoom*100)+'%'
  if(active&&!pending)pending=requestAnimationFrame(draw)
 }
 function fit(){
  if(!active)return
  resize()
  unit=Math.max(880/innerWidth,520/Math.max(100,innerHeight-76))
  camera.right=innerWidth*unit/2;camera.left=-camera.right
  camera.top=(innerHeight-76)*unit/2;camera.bottom=camera.top-innerHeight*unit
  update()
 }
 // Calibrated against the campus screenshot using the roof label positions.
 function reset(){
  x=84.75;y=8;z=-127.04;yaw=.36923;tilt=1.07818
  zoom=Math.min(1.516,innerWidth*unit/706)
  update()
 }
 function rotate(dx,dy){
  if(!tilt)y=ground(x,z)
  yaw=(yaw+dx)%(2*Math.PI)
  tilt=clamp(tilt+dy,0,Math.PI*70/180)
  update()
 }
 // Project a screen displacement onto the horizontal plane through the pivot.
 function pan(dx,dy){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  dy/=Math.cos(tilt)
  x+=unit*(dx*c+dy*s)
  z+=unit*(dy*c-dx*s)
 }
 function change(factor,px=innerWidth/2,py=(innerHeight-76)/2){
  const old=zoom
  zoom=clamp(zoom*factor,1,24)
  const delta=1/old-1/zoom
  pan((px-innerWidth/2)*delta,(py-(innerHeight-76)/2)*delta)
  update()
 }
 document.querySelector('#vreset').onclick=reset
 minus.onclick=()=>change(1/1.35);plus.onclick=()=>change(1.35);scale.onclick=reset
 addEventListener('resize',fit)
 view.addEventListener('wheel',e=>{
  if(!active)return
  e.preventDefault()
  change(Math.exp(clamp(-e.deltaY*(e.deltaMode?16:1)*.002,-1,1)),e.clientX,e.clientY)
 },{passive:false})
 function gesture(){
  const [a,b]=touches.values()
  return b?[(a.x+b.x)/2,(a.y+b.y)/2,Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))]:[a.x,a.y,1]
 }
 view.addEventListener('pointerdown',e=>{
  if(!active||touches.size>=2)return
  view.setPointerCapture(e.pointerId);touches.set(e.pointerId,e)
 })
 view.addEventListener('pointermove',e=>{
  if(!touches.has(e.pointerId))return
  const [a,b,d]=gesture()
  touches.set(e.pointerId,e)
  const [u,v,r]=gesture()
  if(touches.size===1&&(e.pointerType==='touch'||(e.buttons===1&&!e.shiftKey))){
   const speed=Math.PI/Math.max(330,Math.min(innerWidth,innerHeight)*.85)
   rotate((a-u)*speed,(b-v)*speed)
   return
  }
  pan((a-u)/zoom,(b-v)/zoom)
  change(r/d,u,v)
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
  view.addEventListener(type,e=>touches.delete(e.pointerId))
 }
 addEventListener('keydown',e=>{
  if(!active||e.ctrlKey||e.metaKey||e.altKey)return
  e.stopImmediatePropagation()
  const step=Math.PI/24
  const arrow={ArrowLeft:[step,0],ArrowRight:[-step,0],ArrowUp:[0,step],ArrowDown:[0,-step]}[e.code]
  if(arrow){e.preventDefault();rotate(...arrow);return}
  if(e.code==='KeyN'){if(!e.repeat)toggle.click();return}
  const action={Escape:'back',KeyG:'back',KeyM:'vmap'}[e.code]
  if(action){e.preventDefault();if(!e.repeat)document.getElementById(action).click()}
  else if(['Minus','NumpadSubtract'].includes(e.code))minus.click()
  else if(['Equal','NumpadAdd'].includes(e.code))plus.click()
  else if(['Digit0','Numpad0'].includes(e.code))reset()
 })
 return {
  enter(){active=true;setLabels(true);climate(0,0,0);scene.fog.density=.00015;fit();reset()},
  exit(){active=false;layer.hidden=true;touches.clear();cancelAnimationFrame(pending);pending=0}
 }
}
