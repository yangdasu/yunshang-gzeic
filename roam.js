import {Raycaster} from 'three'
import {scene,camera,renderer,uni,buildings,hit,clamp,hypot,sin,cos,atan2,PI,lerp,climate,resize,soft,quality,setQuality} from './engine.js'
import {ground,drive,fieldRoad,approach} from './site.js'
import {animateDetails} from './pond.js'
import {student,atmosphere} from './actors.js'
import {atlas,places} from './atlas.js'
import {initCollision,move,blocked,safe} from './motion.js'
const $=s=>document.querySelector(s),show=(s,v)=>$(s).hidden=!v
const path=[approach(0,15),...drive,...fieldRoad.slice(5,-1).reverse()]
const dist=[0]
for(let i=1;i<path.length;i++)dist.push(dist[i-1]+hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
const length=dist.at(-1)
function trace(s){
 let i=1;while(i<dist.length-1&&dist[i]<s)i++
 let f=clamp((s-dist[i-1])/(dist[i]-dist[i-1]))
 return path[i-1].map((v,j)=>lerp(v,path[i][j],f))
}
export function roam(review){
 initCollision()
 const mood=atmosphere(),crew=[0,1,2,3].map(i=>student(i)),view=$('#view')
 const p={x:0,y:.19,z:0,yaw:0,pitch:-.13,style:0,day:0,sky:0,season:0}
 let mode='home',angle=0,droneY=12,photo=false,hero=true,distCam=4.7,lock=false,keys={},joy=[0,0],touchRun=false,up=0,clock=0,prev=0,auto=-1,hold=null,stickId,tm,lastSave=0,lastRadar=-1
 const map=atlas(p,go),labels=['第三人称','第一人称','无人机'],storage='kaili-walk-10'
 function toast(msg){clearTimeout(tm);$('#toast').textContent=msg;show('#toast',true);tm=setTimeout(()=>show('#toast',false),2200)}
 function reset(){velocity.x=velocity.y=velocity.z=0;fingers.clear();keys={};hold=null;joy=[0,0];stickId=null;up=0;touchRun=false;$('#stick span').style.transform=''}
 // Mouse look also works over the canvas when the browser denies pointer lock.
 let takeoff=null,target=null,selecting=false,down=false,previousPitch=0,zoomFov=62,nearby=-1,firstFov=68
 const velocity={x:0,y:0,z:0}
 const fingers=new Map()
 const settings=$('#sense')
 try{settings.value=localStorage.getItem(storage+'-sensitivity')||100}catch{}
 settings.oninput=()=>{
  $('#senseVal').textContent=settings.value+'%'
  try{localStorage.setItem(storage+'-sensitivity',settings.value)}catch{}
 }
 settings.oninput()
 let looking=false,lastInput='',lastTurn=-10,releasedAt=-1000
 const canLook=()=>mode==='walk'&&!lock&&!photo
 const captured=()=>document.pointerLockElement===view
 addEventListener('pointerdown',e=>{
  lastInput=e.pointerType
  if(looking&&(e.target!==view||lastInput!=='mouse'))mouseLook(false)
 },true)
 view.addEventListener('contextmenu',e=>e.preventDefault())
 function mouseLook(on){
  looking=on
  $('#lookHint').textContent=on?'移动鼠标转向 · 单击释放':'点击画面恢复转向'
  if(!on){
   if(captured())document.exitPointerLock()
   return
  }
  if(!captured()){
   document.activeElement?.blur()
   try{view.requestPointerLock?.()?.catch(()=>{})}catch{}
  }
 }
 function releaseLook(){
  mouseLook(false)
  toast('鼠标已释放　·　点击画面恢复转向')
 }
 document.addEventListener('pointerlockchange',()=>{
  if(captured()){
   if(!looking||!canLook())mouseLook(false)
  }else if(looking){
   releasedAt=performance.now();mouseLook(false)
   if(!document.hidden&&document.hasFocus()&&canLook()){
    if(takeoff)flight()
    else $('#menu').click()
   }
  }
 })
 function turnBy(dx,dy,f=.004){
  if(!dx&&!dy)return
  f*=Number(settings.value)/100
  if(target||selecting)return
  p.yaw+=dx*f*(takeoff ? .675 : 1.25)
  if(down&&dy)down=false
  if(!down)p.pitch=clamp(p.pitch-dy*f*(takeoff ? .55 : .875),takeoff ? -1.57078 : -.84,takeoff ? 1.35 : photo ? 1.37 : angle===1 ? .96 : .51)
  if(takeoff&&$('#gimbal span').textContent==='恢复平视'&&!down)updateAir()
  lastTurn=clock
 }
 view.addEventListener('mousemove',e=>{
  if(looking&&canLook()&&captured())turnBy(e.movementX,e.movementY)
 })
 function close(){show('#toast',false);reset();lock=false;show('#shade',false);document.activeElement?.blur()}
 function panel(id,title){
  if(selecting){selecting=false;updateAir()}
  mouseLook(false);reset();lock=true;show('#shade',true);$('#heading').textContent=title
  for(let k of ['atlas','settings','help','options'])show('#'+k,k===id)
  if(id==='atlas')map.open()
  $('#shade article').scrollTop=0
  if(id==='help')show('#toHome',mode!=='home')
 }
 $('#shade').onclick=e=>{if(e.target===$('#shade'))close()}
 $('#close').onclick=close
 function save(){
  if(mode!=='walk')return
  const pos=takeoff?{...p,...takeoff.pos}:p
  try{localStorage.setItem(storage,JSON.stringify(pos))}catch{}
 }
 function restore(){
  try{
   let data=JSON.parse(localStorage.getItem(storage))
   if(data&&Object.keys(p).every(k=>Number.isFinite(data[k]))&&data.style>=0&&data.style<4&&!blocked(data.x,data.z,0)){
    Object.assign(p,data);return true
   }
  }catch{}
  return false
 }
 function weather(){climate(p.day,p.sky,p.season)}
 function config(dress=false){
  panel('settings',dress?'选择装扮':'时间与天气')
  const root=$('#settings');root.replaceChildren()
  function row(name,key,opts){
   const line=document.createElement('div');line.className='choice';line.innerHTML='<b>'+name+'</b>'
   opts.forEach((v,i)=>{
    let b=document.createElement('button')
    b.textContent=v;b.classList.toggle('sel',i===(key==='quality'?quality:p[key]))
    b.onclick=()=>{
     if(key==='quality')setQuality(i)
     else if(key==='style'){p.style=i;try{localStorage.setItem(storage+'-style',String(i))}catch{}}
     else{p[key]=i;weather()}
     save()
     if(dress){if(angle===1)kind(0);close();toast(v);return}
     for(let el of line.querySelectorAll('button'))el.classList.toggle('sel',el===b)
    }
    line.append(b)
   });root.append(line)
  }
  if(dress)row('服装','style',['暖橙','湖绿','珊瑚','靛蓝'])
  else{
   row('时段','day',['日光','黄昏','夜晚']);row('天气','sky',['晴朗','小雨','飘雪']);row('季节','season',['夏','秋','冬','春']);row('画质','quality',['流畅','均衡','精细'])
  }
 }
 document.querySelectorAll('.help').forEach(b=>b.onclick=()=>panel('help','漫游指南'))
 document.querySelectorAll('.dress').forEach(b=>b.onclick=()=>config(true))
 $('#env').onclick=()=>config();$('#mini').onclick=()=>panel('atlas','校园地图')
 $('#menu').onclick=()=>panel('options','游戏设置')
 $('#resume').onclick=close
 $('#weatherBtn').onclick=()=>config()
 $('#gateBtn').onclick=()=>go(0)
 $('#terrainBtn').onclick=()=>inspect(9)
 $('#tourBtn').onclick=()=>inspect(7)
 function kind(k){
  angle=k
  const air=k===2
  $('#mode span').textContent=labels[k]
  show('#onFoot',!air);show('#inAir',air);show('#lift',air);show('#aim',air)
  $('#run').textContent=air?'加速':'奔跑'
  $('#keyTips').textContent=air?'WASD 平移　 E 升 / Q 降　 F 俯拍　 P 快拍':'WASD 移动　 Shift 奔跑　 M 地图　 H 帮助'
  p.pitch=air?-.58:k===1?0:-.13
  refreshNearby()
 }
 function updateAir(){
  $('#gimbal span').textContent=down?'恢复平视':'垂直俯拍'
  $('#camTop').textContent=down?'平视':'俯拍'
  const caption=target?'解除跟踪':selecting?'取消选点':'目标跟踪'
  $('#track span').textContent=caption
  $('#camTrack').textContent=target?'解锁':selecting?'取消':'跟踪'
  view.style.cursor=selecting?'crosshair':''
  $('#track').setAttribute('aria-pressed',String(!!target))
  $('#aim').classList.toggle('tracked',!!target)
 }
 function flight(){
  reset();stop();selecting=false;target=null;down=false;zoomFov=62
  if(takeoff){
   const {pos,mode}=takeoff;takeoff=null
   kind(mode);Object.assign(p,pos);refreshNearby();toast('已返回起飞点')
  }else{
   const {x,y,z,pitch,yaw}=p
   takeoff={pos:{x,y,z,pitch,yaw},mode:angle}
   droneY=p.y+76;kind(2);toast('无人机已起飞')
  }
  updateAir();map.radar();save()
 }
 function gimbal(){
  if(angle!==2)return
  selecting=false;target=null
  if(down)p.pitch=previousPitch
  else{previousPitch=p.pitch;p.pitch=-PI/2+.00001}
  down=!down;updateAir()
 }
 function tracking(){
  if(angle!==2)return
  if(target||selecting){target=null;selecting=false;show('#toast',false)}
  else{
   mouseLook(false);selecting=true
   toast('点击建筑或地面选择跟踪目标')
  }
  updateAir()
 }
 function pickTarget(e){
  const ray=new Raycaster()
  camera.updateMatrixWorld()
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
  const hit=ray.intersectObjects(scene.children.filter(o=>o.isMesh&&o.visible&&o.userData.parts),false)[0]
  if(!hit){toast('请点选建筑或地面');return}
  target=hit.point;selecting=false;down=false;reset()
  updateAir();toast('已锁定目标 · 左右移动环绕查看')
 }
 $('#flight').onclick=$('#land').onclick=flight
 $('#camTrack').onclick=$('#track').onclick=tracking
 $('#gimbal').onclick=$('#camTop').onclick=gimbal
 // Each map location opens its matching campus view.
 const viewpoints=[10,17,29,2,6,8,7,12,3,13,14,4,5,8,15,16,18,19,20,21,22,23,24,25,26,27]
 function refreshNearby(){
  let best=18,next=-1
  if(angle!==2&&auto<0)places.forEach(([,,x,z],i)=>{
   const dist=hypot(x-p.x,z-p.z)
   if(dist<best){best=dist;next=i}
  })
  if(nearby===next)return
  nearby=next
  show('#nearby',nearby>=0)
  if(nearby>=0)$('#nearby span').textContent='查看'+places[nearby][0]
 }
 $('#nearby').onclick=()=>{if(nearby>=0)inspect(viewpoints[nearby])}
 function stop(){
  auto=-1;$('#auto').textContent='沿主路漫游';$('#auto').classList.remove('on')
 }
 function place(i){
  const [name,,x,z,a,b]=places[i]
  Object.assign(p,safe(x,z));p.yaw=atan2(b-p.z,a-p.x);p.pitch=i===0?.074:i===10?.155:i===8?.19:i===3?.035:i===5?.26:i===4?-.06:.1
  refreshNearby()
  map.radar();return name
 }
 function go(i){close();if(takeoff)flight();stop();toast('已到达　'+place(i));save()}
 function walk(fresh=false,grab=true){
  close();review.exit();mode=document.body.dataset.mode='walk';stop();kind(0)
  if(fresh)place(0)
  if(blocked(p.x,p.z))Object.assign(p,safe(p.x,p.z))
  resize();weather();save()
  if(grab&&(lastInput==='mouse'||(!lastInput&&matchMedia('(any-pointer: fine)').matches)))mouseLook(true)
 }
 function home(){
  if(takeoff)flight()
  mouseLook(false);save();stop();close();review.exit();mode=document.body.dataset.mode='home';resize()
  const has=restore()
  if(!has)place(0)
  try{let n=+localStorage.getItem(storage+'-style');if(crew[n])p.style=n}catch{}
  $('#start span').textContent=has?'继续漫游':'开始漫游';show('#walkGate',has)
  climate(0,0,0)
 }
 let before='home'
 function inspect(index=1){
  if(takeoff)flight()
  mouseLook(false);before=mode;save();close();stop();mode=document.body.dataset.mode='review'
  for(let s of crew)s.group.visible=false
  mood(0,clock,0,false);view.style.filter='';review.enter(index)
 }
 function reviewMap(){
  walk(false,false);$('#mini').click()
 }
 $('#visitHere').addEventListener('openmap',reviewMap)
 $('#visitHere').onclick=()=>{
  const id=review.index
  const i=({28:1,32:14,33:14,34:14,35:14})[id]??viewpoints.indexOf(id)
  if(i<0){reviewMap();return}
  walk();go(i)
 }
 $('#visit').onclick=()=>inspect(7)
 $('#bird').onclick=()=>inspect(9)
 $('#tour').onclick=$('#helpReview').onclick=()=>inspect(7)
 $('#back').onclick=()=>{
  if(before==='home'){home();return}
  const pitch=p.pitch,k=angle
  walk();kind(k);p.pitch=pitch
 }
 $('#start').onclick=()=>walk();$('#walkGate').onclick=()=>walk(true)
 $('#quit').onclick=$('#house').onclick=$('#toHome').onclick=home
 $('#mode').onclick=()=>{if(!takeoff)kind(1-angle)}
 $('#auto').onclick=()=>{
  if(auto>=0){stop();return}
  place(0);auto=0;$('#auto').classList.add('on');$('#auto').textContent='停止漫游';toast('校门出发　·　移动即可接管')
 }
 const ratios=[['原画幅',0],['1:1',1],['4:3',4/3],['16:9',16/9],['3:4',3/4],['9:16',9/16]]
 let ratio=0
 function crop(){
  const r=ratios[ratio][1]||innerWidth/innerHeight
  Object.assign($('#crop').style,{width:Math.min(innerWidth,innerHeight*r)+'px',height:Math.min(innerHeight,innerWidth/r)+'px'})
  $('#ratio').textContent=ratios[ratio][0]
 }
 $('#ratio').onclick=()=>{ratio=(ratio+1)%ratios.length;crop()}
 $('#gridToggle').onclick=()=>$('.grid').hidden=!$('.grid').hidden
 $('#camReset').onclick=()=>{ratio=0;$('#lens').value=24;$('#ev').value=0;meter();crop()}
 function meter(){
  $('#mm').textContent=$('#lens').value+' mm';$('#val').textContent=(+$('#ev').value).toFixed(1)
  view.style.filter=photo?'brightness('+2**(+$('#ev').value)+')':''
 }
 function shoot(v){
  mouseLook(false);reset();stop();photo=v;show('#hud',!v);show('#shoot',v);show('#hideMe',angle===0)
  selecting=false;updateAir();show('#camTrack',angle===2);show('#camTop',angle===2);show('#aim',!v&&angle===2);crop()
  hero=true;$('#hideMe').textContent='隐藏角色';meter()
 }
 $('#camera').onclick=()=>shoot(true);$('#cancel').onclick=()=>shoot(false)
 $('#lens').oninput=$('#ev').oninput=meter
 $('#hideMe').onclick=()=>{hero=!hero;$('#hideMe').textContent=hero?'隐藏角色':'显示角色'}
 function snap(){
  const c=document.createElement('canvas'),a=document.createElement('a'),r=innerWidth/innerHeight
  const cr=(photo&&ratios[ratio][1])||r
  const w=Math.min(1,cr/r),h=Math.min(1,r/cr)
  c.width=Math.round(2400*Math.min(cr,1));c.height=Math.round(2400/Math.max(cr,1))
  const fullW=c.width/w,fullH=c.height/h
  camera.setViewOffset(fullW,fullH,(fullW-c.width)/2,(fullH-c.height)/2,c.width,c.height)
  renderer.setPixelRatio(1);renderer.setSize(c.width,c.height,false)
  renderer.render(scene,camera)
  const g=c.getContext('2d');g.filter=view.style.filter||'none';g.drawImage(view,0,0)
  camera.clearViewOffset();resize();renderer.render(scene,camera)
  c.toBlob(blob=>{
   a.href=URL.createObjectURL(blob);a.download='云上GZEIC-'+Date.now()+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
   toast('已生成照片　·　长边 2400 px')
  },'image/jpeg',.96)
 }
 $('#shutter').onclick=snap
 addEventListener('keydown',e=>{
  if(mode==='review')return
  const k=e.code
  if(k==='Escape'&&(e.repeat||performance.now()-releasedAt<220))return
  if(k==='Escape'&&selecting){tracking();return}
  if(lock){
   if(k==='Escape'){e.preventDefault();close();return}
   if(k==='Enter'&&e.target===$('#query')){$('#places button')?.click();return}
   if(e.target.tagName==='INPUT'||e.repeat)return
   if(!$('#atlas').hidden&&map.key(k)){e.preventDefault();return}
   if((k==='KeyM'&&!$('#atlas').hidden)||(k==='KeyH'&&!$('#help').hidden)||
      (k==='KeyT'&&!$('#settings').hidden)||(k==='KeyR'&&!$('#settings').hidden))close()
   return
  }
  if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(k))return
  keys[k]=1;if(e.repeat)return
  if(mode==='home'){
   if(k==='Enter'){lastInput='';walk()}
   if(k==='KeyR')config(true)
   if(k==='Escape'||k==='KeyH')panel('help','漫游指南')
   return
  }
  if(k==='KeyP'){snap();return}
  if(photo){
   if(k==='Escape'||k==='KeyO')shoot(false)
   if(k==='KeyF')gimbal()
   if(k==='KeyL')tracking()
   if(k==='Enter'||k==='Space'){e.preventDefault();snap()}
   return
  }
  if(k==='Escape'){
   if(takeoff){mouseLook(false);flight()}
   else $('#menu').click()
   return
  }
  if(k==='KeyB')flight()
  if(k==='KeyF')gimbal()
  if(k==='KeyL')tracking()
  if((k==='KeyE'||k==='KeyI')&&!takeoff)$('#nearby').click()
  if(k==='KeyC')$('#mode').click()
  if(k==='KeyM')$('#mini').click()
  if(k==='KeyO')shoot(true)
  if(k==='KeyR'&&!takeoff)config(true)
  if(k==='KeyT')config()
  if(k==='KeyH')panel('help','漫游指南')
  if(k==='KeyG')inspect(9)
  if(k==='KeyV')inspect(7)
  if(k==='KeyX')inspect(10)
  if(k==='KeyJ')inspect(30)
 })
 addEventListener('keyup',e=>keys[e.code]=0)
 addEventListener('blur',()=>{mouseLook(false);reset();save()});addEventListener('pagehide',save)
 addEventListener('resize',()=>{if(mode!=='review')resize();if(photo)crop()})
 function zoom(step){
  if(photo){$('#lens').value=+$('#lens').value-step*3;meter()}
  else if(takeoff)zoomFov=clamp(zoomFov+step*3.5,23,86)
  else if(angle===1)firstFov=clamp(firstFov+step*2.7,33,80)
  else distCam=clamp(distCam+step*.7,3.35,11)
 }
 function span(){
  const [a,b]=fingers.values()
  return hypot(a[0]-b[0],a[1]-b[1])
 }
 view.onpointerdown=e=>{
  if(mode!=='walk'||lock)return
  if(selecting){pickTarget(e);return}
  if(e.pointerType==='mouse'&&!photo){
   if(e.button===0&&!target){
    if(looking)releaseLook()
    else{show('#toast',false);mouseLook(true)}
   }
   return
  }
  if(fingers.size>=2)return
  view.setPointerCapture(e.pointerId)
  hold=[e.clientX,e.clientY,e.pointerId];fingers.set(e.pointerId,hold)
 }
 view.onpointermove=e=>{
  if(e.pointerType==='mouse'&&looking&&canLook()&&!captured()){
   turnBy(e.movementX,e.movementY);return
  }
  const point=fingers.get(e.pointerId)
  if(!point)return
  const two=fingers.size===2,before=two?span():0
  if(!two)turnBy(e.clientX-point[0],e.clientY-point[1],e.pointerType==='touch'?.006:.004)
  point[0]=e.clientX;point[1]=e.clientY
  if(two)zoom((before-span())/12)
 }
 view.onlostpointercapture=e=>{fingers.delete(e.pointerId);hold=fingers.values().next().value||null}
 view.onwheel=e=>{
  if(mode!=='walk'||lock)return
  e.preventDefault();zoom(clamp(e.deltaY*(e.deltaMode?16:1)/100,-5,5))
 }
 const stick=$('#stick')
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stickId=e.pointerId;stick.onpointermove(e)}
 stick.onpointermove=e=>{
  if(stickId!==e.pointerId)return
  const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const d=Math.max(33,hypot(x,y));joy=[x/d,-y/d];$('#stick span').style.transform='translate('+x/d*29+'px,'+y/d*29+'px)'
 }
 stick.onlostpointercapture=()=>{stickId=null;joy=[0,0];$('#stick span').style.transform=''}
 for(let [i,b] of [$('#run'),...$('#lift').children].entries()){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(i===0)touchRun=true;else up=i===1?1:-1}
  b.onlostpointercapture=()=>{if(i===0)touchRun=false;else up=0}
 }
 function motion(dt){
  const {yaw}=p
  const key=k=>keys[k]||0
  let a=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')+joy[1]
  let b=key('KeyD')+key('ArrowRight')-key('KeyA')-key('ArrowLeft')+joy[0]
  const fast=key('ShiftLeft')||key('ShiftRight')||touchRun
  const height=droneY-p.y
  const v=angle===2?(fast?94*clamp(height/150,1,2.4):12*clamp(height/220,1,1.65)):(fast?10.6:4.45),m=hypot(a,b)
  if(m>.08&&auto>=0)stop()
  if(auto>=0){
   const rate=fast?13:5.7
   auto=Math.min(length,auto+dt*rate)
   let [x,z]=trace(auto),[u,w]=trace(auto+6)
   Object.assign(p,{x,z,y:ground(x,z)+.2})
   let turn=atan2(w-z,u-x)-p.yaw
   if(!hold&&clock-lastTurn>.85){p.yaw+=atan2(sin(turn),cos(turn))*Math.min(1,dt*6);p.pitch=lerp(p.pitch,-.14,dt*2)}
   if(auto>=length){stop();p.yaw=-PI/2;p.pitch=-.09;toast('已到达第三教学楼')}
   else $('#auto').textContent='停止漫游　'+Math.round(length-auto)+' m'
   return rate
  }
  let step=v*dt/Math.max(m,1),dx=(cos(yaw)*a-sin(yaw)*b)*step,dz=(sin(yaw)*a+cos(yaw)*b)*step
  const x=p.x,z=p.z
  if(angle===2){
   const rise=key('KeyE')-key('KeyQ')+up
   const speed=velocity
   const blend=1-Math.exp(-dt*(m||rise?fast?6:4:10))
   speed.x=lerp(speed.x,dx/Math.max(dt,.00001),blend);speed.z=lerp(speed.z,dz/Math.max(dt,.00001),blend)
   speed.y=lerp(speed.y,rise*v,blend)
   p.x=clamp(x+speed.x*dt,-257,560);p.z=clamp(z+speed.z*dt,-332,133)
   p.y=ground(p.x,p.z)+.19
   let floor=p.y+2
   for(const b of buildings)if(b.y+b.h+2>floor&&hit(b,p.x,p.z,1.5))floor=b.y+b.h+2
   droneY=clamp(droneY+dt*speed.y,floor,455)
   if(droneY<=floor&&speed.y<0)speed.y=0
  }else if(m>.08)move(p,dx,dz)
  return hypot(p.x-x,p.z-z)/Math.max(dt,.001)
 }
 function pose(dt){
  const actor=crew[p.style],obj=actor.group
  for(let s of crew)s.group.visible=false
  let fov=angle===0?57:firstFov
  if(mode==='home'){
   obj.visible=true
   const portrait=innerWidth/innerHeight<.9
   const [x,z]=approach(portrait?0:-.68,portrait?11:13.5)
   const [u,v]=approach(portrait?0:-.9,portrait?17.5:18.5)
   const [a,b]=approach(portrait?0:-6.6,0)
   obj.position.set(x,ground(x,z)+.19,z);obj.rotation.y=atan2(x-u,z-v)
   actor.tick(dt,0,clock)
   camera.position.set(u,ground(u,v)+(portrait?1.26:1.35),v)
   camera.lookAt(a,ground(a,b)+(portrait?4.85:3.45),b)
   fov=portrait?69:Math.max(45,2*Math.atan(.79/camera.aspect)*180/PI)
  }else{
   const speed=lock?0:motion(dt)
   if(target){
    const dx=target.x-p.x,dz=target.z-p.z
    if(hypot(dx,dz)>.001)p.yaw=atan2(dz,dx)
    p.pitch=clamp(atan2(target.y-droneY,hypot(dx,dz)),-PI/2+.00001,PI/2-.00001)
   }
   if(takeoff)fov=zoomFov
   const {x,y,z,yaw,pitch}=p,dx=cos(yaw),dz=sin(yaw)
   obj.position.set(x,y,z);obj.rotation.y=-yaw-PI/2
   obj.visible=angle===0&&(!photo||hero)
   actor.tick(dt,speed,clock)
   const eye=angle===2?droneY:y+(angle===1?1.61:1.37)
   camera.position.set(x,eye,z)
   if(angle===0){
    let reach=0
    for(let j=.15;j<=distCam;j+=.15){
     const u=x-j*dx*cos(pitch),v=z-j*dz*cos(pitch)
     if(blocked(u,v,.1))break
     reach=j
    }
    if(reach<1.05)obj.visible=false
    let a=x-reach*dx*cos(pitch),b=z-reach*dz*cos(pitch)
    camera.position.set(a,Math.max(eye-reach*sin(pitch)+.74,ground(a,b)+.48),b)
   }
   camera.lookAt(x+dx*cos(pitch)*3,eye+sin(pitch)*3,z+dz*cos(pitch)*3)
   if(photo)fov=2*Math.atan(18/(+$('#lens').value*Math.max(1,camera.aspect)))*180/PI
   if(clock-lastRadar>.1){
    map.radar();refreshNearby();lastRadar=clock
    if(takeoff)$('#altitude').textContent='离地 '+Math.round(droneY-p.y)+' m'
   }
   if(clock-lastSave>2){save();lastSave=clock}
  }
  camera.fov=fov;camera.near=angle===2&&mode==='walk'?.47:.08;camera.updateProjectionMatrix()
  uni.t.value=clock;animateDetails(clock);mood(dt,clock,mode==='home'?0:p.sky)
  renderer.render(scene,camera);$('#loading').hidden=true
 }
 function frame(t){
  requestAnimationFrame(frame)
  if(document.hidden||mode==='review'||window.freeze){prev=t;return}
  if(t-prev<(soft?42:15))return
  const dt=clamp((t-prev)/1000,0,.12);prev=t;clock+=dt;pose(dt)
 }
 home()
 if(/^#\d+$/.test(location.hash))inspect(clamp(+location.hash.slice(1)-1,0,61))
 requestAnimationFrame(frame)
}
