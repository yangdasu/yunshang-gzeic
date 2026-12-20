import {pedestrian,bindStick} from './pedestrian.js'
import {portraits,environment} from './environment.js'
import {Raycaster} from 'three'
import {cycling} from './cycling.js'
import {campusTour} from './tour.js'
import {viewFog,scene,camera,renderer,uni,buildings,hit,clamp,hypot,sin,cos,atan2,PI,lerp,climate,resize,soft,quality,setQuality} from './engine.js'
import {ground,approach} from './site.js'
import {animateDetails} from './pond.js'
import {mascot,roles,atmosphere,prepareRoles} from './actors.js'
import {atlas,places} from './atlas.js'
import {initCollision,floorAt,blocked,safe} from './motion.js'
const $=s=>document.querySelector(s),show=(s,v)=>$(s).hidden=!v
export async function roam(overview){
 await prepareRoles()
 initCollision()
 const mood=atmosphere(),crew=roles.map((_,i)=>mascot(i)),view=$('#view')
 const p={x:0,y:.19,z:0,yaw:0,pitch:-.13,style:0,day:0,sky:0,season:0}
 const images=portraits(crew),ride=cycling(p,toast),tour=campusTour()
 function renderProfile(){
  $('#avatar').src=images[p.style]
  $('#currentRole').textContent=roles[p.style]
 }
 const stages=[['校门'],['双亭曲桥',205,-2.3,-4,190,1,-23,54],['操场',48,48,82,-71,17,-40,55],['校区鸟瞰',-166,203,191,10,1,-80,53]]
 let stage=0
 function switchStage(n){
  stage=(stage+n+stages.length)%stages.length
  $('#stageName').textContent=stages[stage][0]
 }
 $('#stagePrev').onclick=()=>switchStage(-1);$('#stageNext').onclick=()=>switchStage(1)
 $('#about').onclick=()=>panel('version','版本信息')
 $('#homeSettings').onclick=()=>config()
 let mode='home',angle=0,droneY=12,photo=false,hero=true,distCam=6.33,lock=false,touchRun=false,mouseRun=false,boost=false,up=0,clock=0,prev=0,tm,lastSave=0,lastRadar=-1
 const map=atlas(p,go),labels=['第三人称','第一人称','无人机'],storage='kaili-walk-10'
 function toast(msg){clearTimeout(tm);$('#toast').textContent=msg;show('#toast',true);tm=setTimeout(()=>show('#toast',false),2200)}
 let beforeRide=null,orbit=0
 const walker=pedestrian(p),keys=new Set(),joy=[0,0]
 const clearStick=bindStick($('#stick'),joy,()=>mode==='walk'&&!lock&&!photo&&!tour.active)
 function reset(){
  if(!takeoff)ride.stop()
  velocity.x=velocity.y=velocity.z=0
  for(const id of fingers.keys())if(view.hasPointerCapture(id))view.releasePointerCapture(id)
  fingers.clear();keys.clear();clearStick();up=0;mouseRun=false;speedUI()
 }
 // Mouse look also works over the canvas when the browser denies pointer lock.
 let takeoff=null,target=null,selecting=false,down=false,previousPitch=0,zoomFov=62,firstFov=68
 const velocity={x:0,y:0,z:0}
 const fingers=new Map()
 const settings=$('#sense')
 try{settings.value=localStorage.getItem(storage+'-sensitivity')||100}catch{}
 settings.oninput=()=>{
  $('#senseVal').textContent=settings.value+'%'
  try{localStorage.setItem(storage+'-sensitivity',settings.value)}catch{}
 }
 settings.oninput()
 let looking=false,lastInput='',releasedAt=-1000
 const canLook=()=>mode==='walk'&&!lock&&!photo&&!tour.active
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
 const controls={get sensitivity(){
  return Number(settings.value)/100*(photo?clamp(20/Number($('#lens').value),.1,1):1)
 }}
 const pitchLimit=()=>camera.aspect<.8&&hypot(p.x-493.7,p.z+210)<28?.51:.225
 function turnBy(dx,dy){
  if(!dx&&!dy)return
  dx*=controls.sensitivity;dy*=controls.sensitivity
  if(target||selecting||tour.active)return
  if(ride.bike&&!takeoff&&angle===0&&photo)orbit+=dx*.005
  else p.yaw+=dx*(takeoff ? .0027 : .005)
  if(down&&dy)down=false
  if(!down)p.pitch=clamp(p.pitch-dy*(takeoff ? .0022 : .0035),takeoff ? -1.57078 : -.84,takeoff ? 1.35 : photo ? (angle===1?1.37:.225) : angle===1 ? .96 : pitchLimit())
  if(takeoff&&$('#gimbal span').textContent==='恢复平视'&&!down)updateAir()
 }
 document.addEventListener('mousemove',e=>{
  if(looking&&canLook())turnBy(e.movementX,e.movementY)
 })
 let request=0
 function close(){request++;show('#toast',false);reset();lock=false;show('#shade',false);document.activeElement?.blur()}
 function panel(id,title){
  show('#toast',false);clearTimeout(tm)
  if(selecting){selecting=false;updateAir()}
  mouseLook(false);reset();lock=true;show('#shade',true);$('#heading').textContent=title
  for(let k of ['atlas','settings','help','options','version','rides'])show('#'+k,k===id)
  if(id==='atlas')map.open()
  $('#shade article').scrollTop=0
  if(id==='help')show('#toHome',mode!=='home')
 }
 $('#shade').onclick=e=>{if(e.target===$('#shade'))close()}
 $('#close').onclick=close
 // Preserve the original on-disk slots (奶娃, 肥嘟嘟, 牛来) in both save keys.
 const swapSlot=i=>[0,2,1][i]??0
 function save(){
  if(mode!=='walk')return
  const pos=takeoff?{...p,...takeoff.pos}:p
  try{localStorage.setItem(storage,JSON.stringify({...pos,style:swapSlot(pos.style)}))}catch{}
 }
 function restore(){
  try{
   let data=JSON.parse(localStorage.getItem(storage))
   if(data&&Object.keys(p).every(k=>Number.isFinite(data[k]))&&!blocked(data.x,data.z,0)){
    Object.assign(p,data);p.style=swapSlot(data.style);return true
   }
  }catch{}
  return false
 }
 function weather(){climate(p.day,p.sky,p.season,env.opt.minutes)}
 const env=environment(p,storage,weather,save)
 function config(dress=false){
  panel('settings',dress?'选择角色':'环境与音乐')
  const root=$('#settings');root.replaceChildren()
  if(!dress){env.open(root);return}
  const line=document.createElement('div');line.className='roles'
  roles.forEach((label,i)=>{
   const b=document.createElement('button'),img=new Image()
   img.src=images[i];img.alt='';b.append(img,label);b.classList.toggle('sel',i===p.style);b.setAttribute('aria-pressed',String(i===p.style))
   b.onclick=()=>{
    p.style=i;try{localStorage.setItem(storage+'-style',String(swapSlot(i)))}catch{}
    if(angle===1)kind(0)
    renderProfile();save();close();if(mode!=='home')toast('当前角色 · '+label)
   }
   line.append(b)
  })
  root.append(line)
 }
 document.querySelectorAll('.help').forEach(b=>b.onclick=()=>panel('help','漫游指南'))
 document.querySelectorAll('.dress').forEach(b=>b.onclick=()=>config(true))
 $('#env').onclick=()=>config();$('#mini').onclick=()=>panel('atlas','校园地图')
 $('#menu').onclick=()=>panel('options','游戏设置')
 $('#resume').onclick=close
 $('#weatherBtn').onclick=()=>config()
 $('#gateBtn').onclick=()=>go(0)
 function isFast(){
  return !!(keys.has('ShiftLeft')||keys.has('ShiftRight')||mouseRun||(angle===2?boost:touchRun))
 }
 function speedUI(){
  const air=angle===2,fast=isFast(),riding=!!ride.bike&&!air
  show('#speedDial',riding&&angle===0)
  $('#run').textContent=air||riding?(fast?'加速中':'加速'):(fast?'奔跑中':'奔跑')
  $('#run').setAttribute('aria-pressed',String(fast))
  $('#keyTips').textContent=riding?'W 前进　S 刹车　A / D 转向　Shift 加速　C 视角　V 换车':air?'WASD 平移　 '+(fast?'加速中':'按住 Shift 加速')+'　 E 升 / Q 降　 F 俯拍' :'WASD 移动　← → 转镜头　'+(fast?'奔跑中':'按住 Shift 奔跑')+'　 M 地图　 H 帮助'
 }
 function toggleSpeed(){
  if(angle===2)boost=!boost
  else touchRun=!touchRun
  speedUI()
 }
 // A second thumb on the joystick can suppress the synthetic click.
 $('#run').addEventListener('touchstart',e=>{e.preventDefault();toggleSpeed()},{passive:false})
 const runButton=$('#run')
 runButton.onpointerdown=e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return
  runButton.setPointerCapture(e.pointerId)
  mouseRun=true;speedUI()
 }
 runButton.onlostpointercapture=()=>{mouseRun=false;speedUI()}
 function kind(k){
  angle=k
  const air=k===2
  $('#mode span').textContent=labels[k]
  show('#area',!air);show('#altitude',air);show('#onFoot',!air);show('#inAir',air);show('#lift',air);show('#aim',air)
  speedUI()
  p.pitch=air?-.58:k===1?(ride.bike?-.39:0):ride.bike?-.21:-.13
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
  reset();boost=false;selecting=false;target=null;down=false;zoomFov=62
  if(takeoff){
   const {pos,mode}=takeoff;takeoff=null
   kind(mode);Object.assign(p,pos);ride.stop();toast('已返回起飞点')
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
  const hit=ray.intersectObjects(scene.children.filter(o=>o.isMesh&&o.visible&&(o.userData.parts||o.userData.ground)),false)[0]
  if(!hit){toast('请点选建筑或地面');return}
  target=hit.point;selecting=false;down=false;reset()
  updateAir();toast('已锁定目标 · 左右移动环绕查看')
 }
 $('#flight').onclick=$('#land').onclick=flight
 // Touch browsers may suppress the click immediately after dragging the stick.
 for(const button of [$('#flight'),$('#land')]){
  button.addEventListener('touchend',e=>{
   e.preventDefault()
   const t=e.changedTouches[0]
   if(button.contains(document.elementFromPoint(t.clientX,t.clientY)))button.click()
  },{passive:false})
 }
 $('#camTrack').onclick=$('#track').onclick=tracking
 $('#gimbal').onclick=$('#camTop').onclick=gimbal
 function place(i){
  const [name,,x,z,a,b]=places[i]
  Object.assign(p,safe(x,z));p.yaw=atan2(b-p.z,a-p.x);p.pitch=i===0?.074:i===10?.155:i===8?.19:i===3?.035:i===5?.26:i===4?-.06:.1
  walker.align();map.radar();return name
 }
 function go(i){close();if(takeoff)flight();if(ride.bike)dismount();target=null;toast('已到达　'+place(i));save()}
 function walk(fresh=false,grab=true){
  close();overview.exit();mode=document.body.dataset.mode='walk';kind(0)
  if(fresh)place(0)
  const floor=floorAt(p.x,p.z,p.y)
  if(floor===null||blocked(p.x,p.z))Object.assign(p,safe(p.x,p.z))
  else p.y=floor
  walker.align()
  resize();weather();save()
  if(grab&&(lastInput==='mouse'||(!lastInput&&matchMedia('(any-pointer: fine)').matches)))mouseLook(true)
 }
 function home(){
  if(ride.bike){if(takeoff)flight();dismount()}
  touchRun=false
  if(takeoff)flight()
  mouseLook(false);save();close();overview.exit();mode=document.body.dataset.mode='home';resize()
  const has=restore()
  if(!has)place(0)
  try{const key=localStorage.getItem(storage+'-style');if(key!==null&&crew[+key])p.style=swapSlot(+key)}catch{}
  renderProfile();$('#start span').textContent=has?'继续漫游':'单人漫游';show('#walkGate',has)
  env.load(has)
 }
 function terrain(){
  if(takeoff)flight()
  mouseLook(false);save();close();mode=document.body.dataset.mode='terrain'
  for(let s of crew)s.group.visible=false
  if(ride.bike)ride.bike.group.visible=false
  mood(0,clock,0,false);view.style.filter='';overview.enter()
 }
 function leaveTerrain(openMap){
  const pitch=p.pitch,k=angle
  walk(false,!openMap);kind(k);p.pitch=pitch
  if(openMap)$('#mini').click()
 }
 $('#bird').onclick=$('#terrainBtn').onclick=terrain
 $('#back').onclick=()=>leaveTerrain(false)
 $('#vmap').onclick=()=>leaveTerrain(true)
 $('#start').onclick=()=>walk();$('#walkGate').onclick=()=>walk(true)
 $('#quit').onclick=$('#house').onclick=$('#toHome').onclick=home
 $('#mode').onclick=()=>{
  if(takeoff)return
  const pitch=p.pitch
  kind(1-angle)
  if(!ride.bike)p.pitch=angle===1?pitch:clamp(pitch,-.72,pitchLimit())
 }
 function dismount(){
  ride.mount(null);walker.align()
  if(beforeRide){
   distCam=beforeRide.dist;touchRun=beforeRide.run;kind(beforeRide.angle);p.pitch=beforeRide.pitch;beforeRide=null
  }
  speedUI()
 }
 function chooseRide(){
  if(takeoff||photo||tour.active||mode!=='walk')return
  panel('rides','校园骑行')
  $('#walkAvatar').src=images[p.style]
  for(const b of document.querySelectorAll('[data-ride]'))b.setAttribute('aria-pressed',String(+b.dataset.ride===(ride.bike?(ride.bike.hub>.525?1:2):0)))
 }
 async function selectRide(id){
  if(!id){close();dismount();save();toast('已切换为步行');return}
  const ticket=++request
  $('#heading').textContent='正在准备车辆…'
  try{
   const model=await ride.load(id)
   if(ticket!==request||mode!=='walk')return
   if(!ride.mount(model)){close();toast('请到平坦开阔的路面上车');return}
   if(!beforeRide){beforeRide={angle,pitch:p.pitch,dist:distCam,run:touchRun};distCam=4.25;kind(0)}
   orbit=.74
   touchRun=false;close();speedUI();save();toast(model.group.name+'　·　按 C 切换车把视角')
  }catch(err){
   if(ticket===request){close();toast('车辆加载失败，请使用新版 Chrome 或 Edge');console.error(err)}
  }
 }
 for(const b of document.querySelectorAll('[data-ride]'))b.onclick=()=>selectRide(+b.dataset.ride)
 $('#rideBtn').onclick=chooseRide
 function endTour(arrive=false){
  const i=tour.place
  tour.exit();reset();show('#hud',true)
  if(arrive)go(i)
 }
 function startTour(place){
  if(tour.active){endTour();return}
  if(takeoff||photo)return
  mouseLook(false);reset();save();show('#hud',false);show('#toast',false)
  tour.enter(place,p)
 }
 $('#tourBtn').onclick=()=>startTour()
 $('#tourExit').onclick=()=>endTour()
 $('#tourGo').onclick=()=>endTour(true)
 const ratios=[['原画幅',0],['1:1',1],['4:3',4/3],['16:9',16/9],['3:4',3/4],['9:16',9/16]]
 let ratio=0
 function crop(){
  const r=ratios[ratio][1]||innerWidth/innerHeight
  Object.assign($('#crop').style,{width:Math.min(innerWidth,innerHeight*r)+'px',height:Math.min(innerHeight,innerWidth/r)+'px'})
  $('#aspectName').textContent=ratios[ratio][0]
  $('#dimensions').textContent=Math.round(2400*Math.min(r,1))+' × '+Math.round(2400/Math.max(r,1))
  $('#aspect').value=ratio
 }
 const tabs=['focal','ratio','exposure'],dials=['lens','aspect','ev']
 let tab=0
 function setTab(i){
  tab=i
  tabs.forEach((id,j)=>{$('#'+id).classList.toggle('active',i===j);show('#'+dials[j],i===j)})
  const stops=$('#stops')
  stops.replaceChildren()
  const options=[[18,24,35,50,70,85,100],ratios.map(x=>x[0]),[-2,-1,-.5,0,.5,1,2]][i]
  options.forEach((v,k)=>{
   const b=document.createElement('button')
   b.textContent=v
   b.onclick=()=>{const dial=$('#'+dials[i]);dial.value=i===1?k:v;dial.oninput()}
   stops.append(b)
  })
 }
 tabs.forEach((id,i)=>$('#'+id).onclick=()=>setTab(i))
 $('#aspect').oninput=()=>{ratio=+$('#aspect').value;crop()}
 for(const [id,dir] of [['less',-1],['more',1]])$('#'+id).onclick=()=>{
  const dial=$('#'+dials[tab]);dial.stepUp(dir);dial.oninput()
 }
 $('#gridToggle').onclick=()=>$('.grid').hidden=!$('.grid').hidden
 $('#camReset').onclick=()=>{ratio=0;$('#lens').value=24;$('#ev').value=0;meter();crop()}
 function meter(){
  $('#mm').textContent=$('#lens').value+' mm';$('#val').textContent=(+$('#ev').value).toFixed(1)
  view.style.filter=photo?'brightness('+2**(+$('#ev').value)+')':''
 }
 function shoot(v){
  mouseLook(false);reset();photo=v;show('#hud',!v);show('#shoot',v);show('#hideMe',angle===0)
  if(!v)orbit=0
  selecting=false;updateAir();show('#camTrack',angle===2);show('#camTop',angle===2);show('#aim',!v&&angle===2);crop()
  if(v){setTab(0);$('#source').textContent='PRO · '+labels[angle]}
  hero=true;$('#hideMe').textContent='隐藏角色';meter()
 }
 $('#proFlight').onclick=$('#camera').onclick=()=>shoot(true);$('#cancel').onclick=()=>shoot(false)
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
  viewFog();renderer.render(scene,camera)
  const g=c.getContext('2d');g.filter=view.style.filter||'none';g.drawImage(view,0,0)
  camera.clearViewOffset();resize();viewFog();renderer.render(scene,camera)
  c.toBlob(blob=>{
   a.href=URL.createObjectURL(blob);a.download='云上GZEIC-'+Date.now()+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
   toast('已生成照片　·　长边 2400 px')
  },'image/jpeg',.96)
 }
 $('#shutter').onclick=snap
 addEventListener('keydown',e=>{
  if(mode==='terrain')return
  const k=e.code
  if(tour.active){
   if(['Escape','KeyR','ArrowLeft','ArrowRight','Space','Enter','KeyF','KeyX'].includes(k)){
    e.preventDefault();if(e.repeat)return
    if(k==='KeyR'||k==='Escape'||k==='KeyF'||k==='KeyX')endTour()
    else if(k==='Enter')endTour(true)
    else if(k==='Space')$('#tourPlay').click()
    else tour.next(k==='ArrowRight'?1:-1)
   }
   return
  }
  if(k==='Escape'&&(e.repeat||performance.now()-releasedAt<220))return
  if(mode==='walk'&&!lock&&k.startsWith('Arrow'))e.preventDefault()
  if(k==='Escape'&&selecting){tracking();return}
  if(lock){
   if(k==='Escape'||(k==='KeyV'&&!$('#rides').hidden)){e.preventDefault();close();return}
   if(k==='Enter'&&e.target===$('#query')){$('#places button')?.click();return}
   if(e.target.tagName==='INPUT'||e.repeat)return
   if(!$('#atlas').hidden&&map.key(k)){e.preventDefault();return}
   if((k==='KeyM'&&!$('#atlas').hidden)||(k==='KeyH'&&!$('#help').hidden)||
      (k==='KeyT'&&!$('#settings').hidden)||(k==='KeyR'&&!$('#settings').hidden))close()
   return
  }
  if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(k))return
  if(e.repeat)return
  keys.add(k)
  if(mode==='home'){
   if(k==='ArrowLeft'||k==='ArrowRight')switchStage(k==='ArrowLeft'?-1:1)
   if(k==='Enter'){lastInput='';walk()}
   if(k==='KeyR')config(true)
   if(k==='Escape'||k==='KeyH')panel('help','漫游指南')
   return
  }
  if(k==='ShiftLeft'||k==='ShiftRight'){
   speedUI()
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
  if(k==='KeyC')$('#mode').click()
  if(k==='KeyM')$('#mini').click()
  if(k==='KeyO')shoot(true)
  if(k==='KeyR'&&!takeoff)startTour()
  if(k==='KeyX'&&!takeoff)startTour(0)
  if(k==='KeyF'&&!takeoff)startTour(3)
  if(k==='KeyV'&&!takeoff)chooseRide()
  if(k==='KeyT')config()
  if(k==='KeyH')panel('help','漫游指南')
  if(k==='KeyG')terrain()
 })
 addEventListener('keyup',e=>{
  keys.delete(e.code)
  if(e.code==='ShiftLeft'||e.code==='ShiftRight')speedUI()
 })
 function pauseInput(){mouseLook(false);touchRun=boost=false;reset();save()}
 addEventListener('blur',pauseInput);addEventListener('pagehide',pauseInput)
 addEventListener('resize',()=>{if(mode!=='terrain')resize();if(photo)crop()})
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
  if(mode!=='walk'||lock||tour.active)return
  if(selecting){pickTarget(e);return}
  if(e.pointerType==='mouse'&&!photo){
   if(e.button===0&&!target){
    if(looking)releaseLook()
    else{show('#toast',false);mouseLook(true)}
   }
   return
  }
  if(fingers.size>=2)return
  if(e.pointerType!=='mouse')e.preventDefault()
  view.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,[e.clientX,e.clientY])
 }
 view.onpointermove=e=>{
  if(e.pointerType==='mouse'&&!e.buttons){fingers.delete(e.pointerId);return}
  const point=fingers.get(e.pointerId)
  if(!point)return
  const two=fingers.size===2,before=two?span():0
  if(!two)turnBy(e.clientX-point[0],e.clientY-point[1])
  point[0]=e.clientX;point[1]=e.clientY
  if(two)zoom((before-span())/12)
 }
 view.onlostpointercapture=e=>{fingers.delete(e.pointerId)}
 view.onwheel=e=>{
  if(mode!=='walk'||lock||tour.active)return
  e.preventDefault();zoom(clamp(e.deltaY*(e.deltaMode?16:1)/100,-5,5))
 }
 for(const type of ['pointercancel','pointerup'])addEventListener(type,e=>fingers.delete(e.pointerId),true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseInput()})
 for(let [i,b] of Array.from($('#lift').children).entries()){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);up=i===0?1:-1}
  b.onlostpointercapture=()=>{up=0}
 }
 function motion(dt){
  const {yaw}=p
  const key=k=>Number(keys.has(k))
  let a=joy[1]+key('KeyW')-key('KeyS'),b=joy[0]+key('KeyD')-key('KeyA')
  const fast=isFast()
  if(!takeoff&&!ride.bike){
   // Keep short integration steps on slower devices and after long frames.
   let distance=0
   for(let remaining=dt;remaining>0;remaining-=.06){
    const seconds=Math.min(remaining,.06)
    distance+=walker.update(seconds,b,a,keys,fast,controls)*seconds
   }
   return distance/Math.max(.00001,dt)
  }
  a+=key('ArrowUp')-key('ArrowDown');b+=key('ArrowRight')-key('ArrowLeft')
  const height=droneY-p.y
  if(ride.bike&&!takeoff)return ride.move(dt,a,b,fast)
  const v=1.2*(fast?120*clamp(height/150,1,2.4):20*clamp(height/220,1,1.65)),m=hypot(a,b)
  let step=v*dt/Math.max(m,1),dx=(cos(yaw)*a-sin(yaw)*b)*step,dz=(sin(yaw)*a+cos(yaw)*b)*step
  const x=p.x,z=p.z
  const rise=key('KeyE')-key('KeyQ')+up
  if(target){
   const radius=hypot(x-target.x,z-target.z),r=clamp(radius-a*step,2,950)
   const heading=yaw-b*step/Math.max(12,radius)
   dx=target.x-r*cos(heading)-x;dz=target.z-r*sin(heading)-z
  }
  const speed=velocity
  const blend=1-Math.exp(-dt*(m||rise?fast?6:4:10))
  speed.x=lerp(speed.x,dx/Math.max(dt,.00001),blend);speed.z=lerp(speed.z,dz/Math.max(dt,.00001),blend)
  speed.y=lerp(speed.y,rise*v,blend)
  const coast=(value,delta,lo,hi)=>clamp(value+delta*clamp((delta>0?hi-value:value-lo)/20,.1,1),lo,hi)
  p.x=coast(x,target?dx:speed.x*dt,-257,560);p.z=coast(z,target?dz:speed.z*dt,-332,133)
  if(target)speed.x=speed.z=0
  p.y=ground(p.x,p.z)+.19
  let floor=p.y+2
  for(const b of buildings)if(b.y+b.h+2>floor&&hit(b,p.x,p.z,1.5))floor=b.y+b.h+2
  droneY=clamp(droneY+dt*speed.y,floor,455)
  if(droneY<=floor&&speed.y<0)speed.y=0
  return hypot(p.x-x,p.z-z)/Math.max(dt,.001)
 }
 function pose(dt){
  const actor=crew[p.style],obj=actor.group
  for(let s of crew)s.group.visible=false
  if(ride.bike)ride.bike.group.visible=false
  let fov=angle===0?57:firstFov
  if(tour.active){
   tour.draw(camera,dt);uni.t.value=clock;animateDetails(clock);mood(dt,clock,p.sky);viewFog();renderer.render(scene,camera);$('#loading').hidden=true;return
  }
  if(mode==='home'&&stage!==0){
   const [,x,y,z,a,b,c,f]=stages[stage]
   camera.position.set(x,y,z);camera.lookAt(a,b,c)
   fov=innerWidth<innerHeight?f+6:f
  }else if(mode==='home'){
   obj.visible=true
   const portrait=innerWidth/innerHeight<.9
   const distance=portrait?Math.max(18,11.5/camera.aspect):21.5
   const [x,z]=approach(portrait?1.04:-1.07,portrait?distance-6.1:16.48)
   const [u,v]=approach(portrait?0:-1.85,distance)
   const [a,b]=approach(portrait?0:-4.45,0)
   obj.position.set(x,ground(x,z)+.19,z);obj.rotation.set(0,atan2(x-u,z-v),0,'YXZ')
   actor.tick(dt,0,clock)
   camera.position.set(u,ground(u,v)+(portrait?1.26:1.35),v)
   camera.lookAt(a,ground(a,b)+(portrait?4.33:3.45),b)
   fov=portrait?69:Math.max(45,2*Math.atan(.79/camera.aspect)*180/PI)
  }else{
   const speed=lock?0:motion(dt)
   if(target){
    const dx=target.x-p.x,dz=target.z-p.z
    if(hypot(dx,dz)>.001)p.yaw=atan2(dz,dx)
    p.pitch=clamp(atan2(target.y-droneY,hypot(dx,dz)),-PI/2+.00001,PI/2-.00001)
   }
   if(takeoff)fov=zoomFov
   const {x,y,z,yaw,pitch}=p
   const riding=ride.bike&&!takeoff
   if(riding&&!photo&&!lock&&speed>.05)orbit*=Math.exp(-dt*5)
   const heading=yaw+(riding&&angle===0?orbit:0),dx=cos(heading),dz=sin(heading)
   if(!takeoff&&!riding){
    if(angle===0)fov=camera.aspect<.8?69:56
    walker.pose(actor,camera,dt,clock,speed,angle===1,!photo||hero,distCam)
   }else if(takeoff){
    camera.position.set(x,droneY,z)
    camera.rotation.set(pitch,-yaw-PI/2,0,'YXZ')
   }else{
    ride.pose(actor,angle===1,!photo||hero,dt,clock)
    if(angle===0){
     const eye=y+1.37
     let reach=0
     for(let j=.15;j<=distCam;j+=.15){
      const u=x-j*dx*cos(pitch),v=z-j*dz*cos(pitch)
      if(blocked(u,v,.1)||(u< -64.68&&u> -66&&v> -123.5&&v< -76.5))break
      reach=j
     }
     if(reach<1.05){obj.visible=false;ride.bike.group.visible=false}
     const a=x-reach*dx*cos(pitch),b=z-reach*dz*cos(pitch),focus=photo?0:1.7
     camera.position.set(a,Math.max(eye-reach*sin(pitch)+.46,ground(a,b)+.48),b)
     camera.lookAt(x+dx*cos(pitch)*focus,eye+sin(pitch)*focus-.32,z+dz*cos(pitch)*focus)
    }else{
     const scooter=ride.bike.group,tall=camera.aspect<.85
     camera.position.set(0,ride.bike.hub>.525?1.39:1.35,tall?.46:.34).applyQuaternion(scooter.quaternion).add(scooter.position)
     camera.rotation.set(scooter.rotation.x+clamp(pitch,-.68,-.19),scooter.rotation.y,0,'YXZ')
     fov=clamp(firstFov+(tall?18:3),54,95)
    }
   }
   if(photo)fov=2*Math.atan(18/(+$('#lens').value*Math.max(1,camera.aspect)))*180/PI
   if(clock-lastRadar>.1){
    map.radar();lastRadar=clock
    if(takeoff){
     const heading=(Math.round(p.yaw*180/PI+90)%360+360)%360
     const d=Math.round(hypot(p.x-takeoff.pos.x,p.z-takeoff.pos.z))
     $('#altitude').textContent=heading+'°　离地 '+Math.round(droneY-p.y)+' m　距起点 '+d+' m'
    }
   }
   if(clock-lastSave>2){save();lastSave=clock}
  }
  camera.fov=fov;camera.near=angle===2&&mode==='walk'?.47:.08;camera.updateProjectionMatrix()
  uni.t.value=clock;animateDetails(clock);mood(dt,clock,p.sky)
  viewFog();renderer.render(scene,camera);$('#loading').hidden=true
 }
 function frame(t){
  requestAnimationFrame(frame)
  if(document.hidden||mode==='terrain'||window.freeze){prev=t;return}
  if(t-prev<(soft?42:15))return
  const dt=clamp((t-prev)/1000,0,.12);prev=t;clock+=dt;if(!lock&&mode==='walk')env.tick(dt);pose(dt)
 }
 home()
 if(location.hash==='#cycling'){walk(true,false);chooseRide();selectRide(1)}
 if(location.hash==='#pond'||location.hash==='#tour'){walk(false,false);startTour(location.hash==='#pond'?3:0)}
 requestAnimationFrame(frame)
}
