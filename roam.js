import {scene,camera,renderer,uni,clamp,hypot,sin,cos,atan2,PI,lerp,climate,resize,soft,quality,setQuality} from './engine.js'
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
 function reset(){keys={};hold=null;joy=[0,0];stickId=null;up=0;touchRun=false;$('#stick span').style.transform=''}
 // Mouse look also works over the canvas when the browser denies pointer lock.
 let looking=false,lastInput='',lastTurn=-10,releasedAt=-1000
 const canLook=()=>mode==='walk'&&!lock&&!photo
 const captured=()=>document.pointerLockElement===view
 addEventListener('pointerdown',e=>lastInput=e.pointerType,true)
 function mouseLook(on){
  looking=on
  $('#lookHint').textContent=on?'移动鼠标转向　 ·　 Esc 释放鼠标':'点击画面恢复转向'
  if(!on){
   if(captured())document.exitPointerLock()
   return
  }
  if(!captured()){
   try{view.requestPointerLock?.()?.catch(()=>{})}catch{}
  }
 }
 function releaseLook(){
  releasedAt=performance.now()
  mouseLook(false)
  toast('鼠标已释放　·　点击画面恢复转向')
 }
 document.addEventListener('pointerlockchange',()=>{
  if(captured()){
   if(!looking||!canLook())mouseLook(false)
  }else if(looking)releaseLook()
 })
 function turnBy(dx,dy,f=.004){
  if(!dx&&!dy)return
  p.yaw+=dx*f;p.pitch=clamp(p.pitch-dy*f,-1.43,1.03)
  lastTurn=clock
 }
 view.addEventListener('mousemove',e=>{
  if(looking&&canLook()&&captured())turnBy(e.movementX,e.movementY)
 })
 function close(){show('#toast',false);reset();lock=false;show('#shade',false);document.activeElement?.blur()}
 function panel(id,title){
  mouseLook(false);reset();lock=true;show('#shade',true);$('#heading').textContent=title
  for(let k of ['atlas','settings','help'])show('#'+k,k===id)
  if(id==='atlas')map.open()
  if(id==='help')show('#toHome',mode!=='home')
 }
 $('#shade').onclick=e=>{if(e.target===$('#shade'))close()}
 $('#close').onclick=close
 function save(){
  if(mode!=='walk')return
  const pos=angle===2?{...p,...safe(p.x,p.z)}:p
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
     if(dress){close();toast(v);return}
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
 function kind(k){
  if(k===2&&angle!==2)droneY=p.y+16
  angle=k;$('#mode').textContent=labels[k];show('#lift',k===2);p.pitch=k===2?-.45:k===1?0:-.13
 }
 function stop(){
  auto=-1;$('#auto').textContent='沿主路漫游';$('#auto').classList.remove('on')
 }
 function place(i){
  const [name,,x,z,a,b]=places[i]
  Object.assign(p,safe(x,z));p.yaw=atan2(b-p.z,a-p.x);p.pitch=i===0?.074:i===10?.155:i===8?.19:i===3?.035:i===5?.26:i===4?-.06:.1
  if(angle===2)kind(0)
  map.radar();return name
 }
 function go(i){close();stop();toast('已到达　'+place(i));save()}
 function walk(fresh=false){
  close();review.exit();mode=document.body.dataset.mode='walk';stop();kind(0)
  if(fresh)place(0)
  if(blocked(p.x,p.z))Object.assign(p,safe(p.x,p.z))
  resize();weather();save()
  if(lastInput==='mouse'||(!lastInput&&matchMedia('(any-pointer: fine)').matches))mouseLook(true)
 }
 function home(){
  mouseLook(false);save();stop();close();review.exit();mode=document.body.dataset.mode='home';resize()
  const has=restore()
  if(!has)place(0)
  try{let n=+localStorage.getItem(storage+'-style');if(crew[n])p.style=n}catch{}
  $('#start span').textContent=has?'继续漫游':'开始漫游';show('#walkGate',has)
  climate(0,0,0)
 }
 let before='home'
 function inspect(index=1){
  mouseLook(false);before=mode;save();close();stop();mode=document.body.dataset.mode='review'
  for(let s of crew)s.group.visible=false
  mood(0,clock,0,false);view.style.filter='';review.enter(index)
 }
 $('#visit').onclick=()=>inspect(7)
 $('#bird').onclick=$('#helpReview').onclick=()=>inspect()
 $('#back').onclick=()=>before==='home'?home():walk()
 $('#start').onclick=()=>walk();$('#walkGate').onclick=()=>walk(true)
 $('#house').onclick=$('#toHome').onclick=home
 $('#mode').onclick=()=>kind((angle+1)%3)
 $('#auto').onclick=()=>{
  if(auto>=0){stop();return}
  place(0);auto=0;$('#auto').classList.add('on');$('#auto').textContent='停止漫游';toast('校门出发　·　移动即可接管')
 }
 function meter(){
  $('#mm').textContent=$('#lens').value+' mm';$('#val').textContent=(+$('#ev').value).toFixed(1)
  view.style.filter=photo?'brightness('+2**(+$('#ev').value)+')':''
 }
 function shoot(v){
  mouseLook(false);reset();stop();photo=v;show('#hud',!v);show('#shoot',v);show('#hideMe',angle===0)
  hero=true;$('#hideMe').textContent='隐藏角色';meter()
 }
 $('#camera').onclick=()=>shoot(true);$('#cancel').onclick=()=>shoot(false)
 $('#lens').oninput=$('#ev').oninput=meter
 $('#hideMe').onclick=()=>{hero=!hero;$('#hideMe').textContent=hero?'隐藏角色':'显示角色'}
 function snap(){
  const c=document.createElement('canvas'),a=document.createElement('a'),r=innerWidth/innerHeight
  c.width=Math.round(2400*Math.min(r,1));c.height=Math.round(2400/Math.max(r,1))
  renderer.setPixelRatio(1);renderer.setSize(c.width,c.height,false)
  renderer.render(scene,camera)
  const g=c.getContext('2d');g.filter=view.style.filter||'none';g.drawImage(view,0,0)
  resize();renderer.render(scene,camera)
  c.toBlob(blob=>{
   a.href=URL.createObjectURL(blob);a.download='云上GZEIC-'+Date.now()+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
   toast('已生成照片　·　长边 2400 px')
  },'image/jpeg',.96)
 }
 $('#shutter').onclick=snap
 addEventListener('keydown',e=>{
  if(mode==='review')return
  const k=e.code
  if(lock){if(k==='Escape'||(k==='KeyM'&&e.target.tagName!=='INPUT'))close();return}
  if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(k))return
  keys[k]=1;if(e.repeat)return
  if(mode==='home'){
   if(k==='Enter'){lastInput='';walk()}
   if(k==='KeyR')config(true)
   if(k==='Escape')panel('help','漫游指南')
   return
  }
  if(photo){
   if(k==='Escape'||k==='KeyO')shoot(false)
   if(k==='Enter'||k==='Space'){e.preventDefault();snap()}
   return
  }
  if(k==='Escape'){
   if(looking)releaseLook()
   else if(performance.now()-releasedAt>250)panel('help','漫游指南')
   return
  }
  if(k==='KeyC')$('#mode').click()
  if(k==='KeyM')$('#mini').click()
  if(k==='KeyO')shoot(true)
  if(k==='KeyR')config(true)
  if(k==='KeyT'){p.day=(p.day+1)%3;weather()}
  if(k==='KeyG')inspect(9)
  if(k==='KeyJ')inspect(30)
 })
 addEventListener('keyup',e=>keys[e.code]=0)
 addEventListener('blur',()=>{mouseLook(false);reset();save()});addEventListener('pagehide',save)
 addEventListener('resize',()=>{if(mode!=='review')resize()})
 view.onpointerdown=e=>{
  if(mode!=='walk'||lock||hold)return
  if(e.pointerType==='mouse'&&!photo){
   if(e.button===0&&!captured()){
    show('#toast',false);mouseLook(true)
   }
   return
  }
  view.setPointerCapture(e.pointerId);hold=[e.clientX,e.clientY,e.pointerId]
 }
 view.onpointermove=e=>{
  if(e.pointerType==='mouse'&&looking&&canLook()&&!captured()){
   turnBy(e.movementX,e.movementY);return
  }
  if(!hold||e.pointerId!==hold[2])return
  const f=e.pointerType==='touch'?.006:.004
  turnBy(e.clientX-hold[0],e.clientY-hold[1],f)
  hold[0]=e.clientX;hold[1]=e.clientY
 }
 view.onlostpointercapture=e=>{if(hold?.[2]===e.pointerId)hold=null}
 view.onwheel=e=>{
  if(mode!=='walk')return
  if(photo){$('#lens').value=+$('#lens').value-Math.sign(e.deltaY)*3;meter()}
  else distCam=clamp(distCam+Math.sign(e.deltaY)*.45,2.5,10)
 }
 const stick=$('#stick')
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stickId=e.pointerId;stick.onpointermove(e)}
 stick.onpointermove=e=>{
  if(stickId!==e.pointerId)return
  const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const d=Math.max(31,hypot(x,y));joy=[x/d,-y/d];$('#stick span').style.transform='translate('+x/d*29+'px,'+y/d*29+'px)'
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
  const v=(angle===2?fast?55:19:fast?7.5:3.4),m=hypot(a,b)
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
   let u=clamp(x+dx,-257,560),w=clamp(z+dz,-332,133)
   p.x=u;p.z=w;p.y=ground(u,w)+.19
   droneY=clamp(droneY+dt*v*(key('KeyE')-key('KeyQ')+up),p.y+2,455)
  }else if(m>.08)move(p,dx,dz)
  return hypot(p.x-x,p.z-z)/Math.max(dt,.001)
 }
 function pose(dt){
  const actor=crew[p.style],obj=actor.group
  for(let s of crew)s.group.visible=false
  let fov=angle===0?57:68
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
   if(clock-lastRadar>.1){map.radar();lastRadar=clock}
   if(clock-lastSave>2){save();lastSave=clock}
  }
  camera.fov=fov;camera.near=angle===2&&mode==='walk'?.47:.08;camera.updateProjectionMatrix()
  uni.t.value=clock;animateDetails(clock);mood(dt,clock,mode==='home'?0:p.sky)
  renderer.render(scene,camera);$('#loading').hidden=true
 }
 const cycle=$('#mode').onclick
 $('#mode').onclick=()=>{
  if(angle===2)Object.assign(p,safe(p.x,p.z))
  cycle()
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
