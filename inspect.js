import * as T from 'three'
import {scene,camera,renderer,uni,mats,textures,V,col,clamp,smooth,lerp,rand,pick,sin,cos,sqrt,PI,abs,min,max,hypot,atan2,round,floor,tau,quad,box,pole,local,world,solid,hit,line,rect,wallSign,canvasTex,colliders,buildings,treeSpots,roads} from './engine.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {resize,climate,soft} from './engine.js'
import {ground,drive,fieldRoad} from './site.js'
import {animateDetails} from './pond.js'
export const presets=[
 ['校区鸟瞰',-224,179,217,19,0,-71,51],
 ['进校路线',196,380,203,167,-6,-121,44],
 ['双亭曲桥',243,58,5,184,-2,0,57],
 ['第三教学楼',-114,42,-27,-108,7,-100,52],
 ['操场',65,6.4,36,-30,4,-15,55],
 ['篮球场',-140,9,16,-124,2.9,-12,58],
 ['林荫道',-47,4.43,-67,23,4,-67,58],
 ['第一教学楼',54,35,17,132,6,-5,50],
 ['宿舍天桥',-108,76,-163,-154,7,-265,48],
 ['总平面',130,598,-103,130,0,-103.1,53],
 ['校门正面',524.21,-9.16,-232.65,493.7,-8.35,-210,40],
 ['池畔近景',205,-2.3,-4,190,-.54,-23,39],
 ['第二教学楼',244,33,-48,197,1,-112,49],
 ['第四教学楼',-143,34,16,-213,12,-1,51],
 ['图书馆',-175,19,-53,-182,14,-96,51],
 ['第一二食堂',47,56,-95,-5,23,-151,45],
 ['二食堂',250,42,-213,208,-2,-192,47],
 ['家属区',426,89,-38,367,0,-142,52],
 ['1栋宿舍',-23,30,-31,-12,7,-84,48],
 ['2栋宿舍',39,37,-26,63,7,-84,52],
 ['3栋宿舍',155,34,-69,126,6,-103,48],
 ['4栋宿舍',201,43,-85,171,8,-144,46],
 ['5栋宿舍',-32,41,-62,-19,12,-111,47],
 ['6栋宿舍',16,42,-63,28,12,-110,46],
 ['7栋宿舍',146,41,-154,159,11,-206,47],
 ['8栋宿舍',81,41,-152,104,12,-207,48],
 ['9栋宿舍',-161,45,-244,-125,12,-296,50],
 ['10栋宿舍',-138,40,-255,-175,12,-298,47],
 ['家属区主路',339,ground(339,-100.72)+2.15,-100.72,260,ground(260,-30.5)+2.2,-30.5,66],
 ['双塘转弯',224,ground(224,-9)+2.3,-9,195,ground(195,-43.5)+2.2,-43.5,70],
 ['家属区路口',341.6,167,-112.2,330,-12,-127.8,46],
 ['教学区路网',-62,421,-62,-62,0,-64,49],
 ['食堂东门',22,19.1,-159,5.75,21.25,-156.46,47],
 ['食堂尖塔',-41,32,-208,-15,27.7,-164,48],
 ['食堂南侧',-10,43,-109,-7,24.6,-145,61],
 ['食堂商铺',18.3,19.34,-155.6,24.7,19.85,-148.45,63]
]
presets.push(...[["家属区 01", 297.35, 32.73, -135.91, 255, 2.16, -158, 45], ["家属区 02", 316.9, 27.49, -169.8, 282, 2.295, -188, 45], ["家属区 03", 310.37, 30.27, -112.47, 271, 1.85, -133, 45], ["家属区 04", 333.41, 25.88, -142.57, 300, 1.76, -160, 45], ["家属区 05", 341.45, 39.15, -140.52, 329, 2.13, -197, 45], ["家属区 06", 404.12, 35.48, -128.45, 357, -1.54, -162, 45], ["家属区 07", 395.93, 45.67, -40.59, 343, 3.815, -79, 45], ["家属区 08", 448.21, 38.09, -80.56, 398, -1.62, -117, 45], ["家属区 09", 479.62, 26.64, -123.38, 442, -2.855, -150, 45], ["家属区 10", 506.76, 20.2, -155.24, 476, -3.915, -177, 45], ["家属区 11", 498.68, 47.87, -148.43, 433, -3.665, -195, 45], ["附楼 01", -87.38, 34.27, -123.86, -98, 12.0, -157, 45], ["附楼 02", -88.29, 36.07, -178.57, -99, 13.61, -212, 45], ["附楼 03", -156.83, 41.49, -172.96, -113, 12.04, -187, 45], ["附楼 04", -128.06, 44.37, -170.8, -80.6, 12.47, -186, 45], ["附楼 05", -169.52, 37.39, -83.03, -182, 11.2, -122, 45], ["附楼 06", -233.98, 31.35, -126.4, -204, 11.2, -136, 45], ["附楼 07", -183.07, 40.54, -132.99, -193, 19.7, -164, 45], ["附楼 08", -187.37, 47.68, -153.19, -138, 14.5, -169, 45], ["附楼 09", -219.98, 40.45, -177.4, -190, 20.3, -187, 45], ["附楼 10", -208.07, 29.04, -125.99, -218, 8.2, -157, 45], ["附楼 11", -291.45, 43.64, -104.2, -239, 8.39, -121, 45], ["附楼 12", -92.41, 61.75, -169.11, -111, 18.55, -234, 45], ["附楼 13", -3.97, 41.5, -173.23, 0.1, 20.62, -205.6, 45], ["附楼 14", 164.73, 37.44, -148.89, 144, 16.6, -174, 45], ["食堂北侧附楼", 64.74, 33.97, -174.74, 56, 14.73, -203.5, 45]])
const offsets={3:4.5,5:1.9,7:-1,8:15,12:4,16:7,17:3,18:3,19:3,20:4,21:5,22:8,23:8,24:8,25:8,26:17,27:17}
for(const [k,v] of Object.entries(offsets)){const p=presets[+k];p[2]+=v;p[5]+=v}
const anchors=[
 [3,-108,21,-98],[7,137,16,-1],[12,197,13,-111],[13,-213,22,0],[14,-185,15,-98],
 [15,-15,31,-154],[16,209,6,-195],[17,358,9,-162],
 [4,3,1,2],[5,-120,1,0],[10,494,-12,-210],[2,190,5,5],
 [8,-161,15,-251],[18,-12,17,-83],[19,63,17,-83],[20,127,16,-103],[21,171,20,-144],[22,-27,25,-110],
 [23,33,25,-110],[24,159,31,-205],[25,104,32,-207],[26,-123,24,-294],[27,-176,24,-297]
]
export function inspect(){
 let active=false
 const $=s=>document.querySelector(s)
 let labels=true,buttons,index=0,day=0,t=0,last=0,keys={},drag=false,dirty=true
 const orbit=new OrbitControls(camera,renderer.domElement)
 orbit.enabled=false;orbit.screenSpacePanning=true;orbit.enableDamping=false;orbit.minDistance=.62;orbit.maxDistance=610;orbit.maxPolarAngle=PI*.69;orbit.rotateSpeed=.57;orbit.zoomSpeed=1.19
 orbit.addEventListener('change',()=>dirty=true)
 orbit.addEventListener('start',()=>drag=true)
 orbit.addEventListener('end',()=>drag=false)
 // Trace the same road vertices used to generate the campus geometry.
 const route=[...drive,...fieldRoad.slice(5,-1).reverse(),[-108,-72]]
 const canopy=scene.children.filter(m=>m.name.startsWith('leaf'))
 $('#trees').onclick=()=>{
  const visible=!canopy[0].visible
  for(const m of canopy)m.visible=visible
  $('#trees').setAttribute('aria-pressed',String(visible))
  $('#trees').textContent=visible?'隐藏树冠':'显示树冠'
  renderer.shadowMap.needsUpdate=true;dirty=true
 }
 const trace=document.createElementNS('http://www.w3.org/2000/svg','svg')
 trace.id='trace'
 trace.innerHTML='<polyline stroke="#fff9e8" stroke-width="8"/><polyline stroke="#e3182d" stroke-width="4.6"/>'
 $('#pins').before(trace)
 const routePoints=route.map(([x,z])=>V(x,ground(x,z)+.38,z))
 const pins=anchors.map(([i,x,y,z])=>{
  const el=document.createElement('button');el.textContent=i===10?'校门':presets[i][0];el.dataset.dorm=i>=18?'1':'0'
  el.onclick=()=>choose(i);$('#pins').append(el)
  return {el,i,pos:V(x,y+(offsets[i]||0)+(i===10?8.3:i===14?12:0),z)}
 })
 function project(){
  camera.updateMatrixWorld()
  const occupied=[],W=innerWidth,H=innerHeight
  const showRoute=index===1&&labels&&camera.position.y>52
  trace.style.display=showRoute?'block':'none'
  if(showRoute){
   const line=routePoints.map(v=>v.clone().project(camera))
   if(line.some(p=>p.z>1||p.z< -1))trace.style.display='none'
   else for(let path of trace.querySelectorAll('polyline'))path.setAttribute('points',line.map(p=>[(p.x+1)*W/2,(1-p.y)*H/2].join(',')).join(' '))
  }
  for(let {el,i,pos} of pins){
   const p=pos.clone().project(camera),x=(p.x+1)*W/2,y=(1-p.y)*H/2
   let ok=labels&&abs(p.z)<1&&x>41&&x<W-41&&y>103&&y<H-116&&(camera.position.y>38||index===i)
   if(ok&&index>=36)ok=false
   if(ok&&index===15&&i!==15)ok=false
   if(ok&&index===30&&i!==17)ok=false
   if(ok&&index===31&&![3,4,5,13,14,15,18,19,22,23].includes(i))ok=false
   if(ok&&index===1&&W<650&&![10,3,12,4,17].includes(i))ok=false
   if(ok&&index===1&&![10,17,12,7,2,3,4].includes(i))ok=false
   if(ok){
    let l=x-el.textContent.length*5.75-10,r=2*x-l
    let dy=[0,-36,36,-69,69,-104,104].find(d=>y+d>97&&y+d<H-105&&!occupied.some(([a,b,v])=>r>a&&l<b&&abs(y+d-v)<34))
    ok=dy!==undefined
    if(ok){occupied.push([l,r,y+dy]);el.style.transform='translate(-50%,-100%) translate('+x+'px,'+(y+dy)+'px)';el.style.setProperty('--tail',Math.abs(dy)+7+'px');el.classList.toggle('below',dy>0);el.classList.toggle('current',index===i)}
   }
   el.hidden=!ok
  }
 }
 $('#labels').onclick=()=>{labels=!labels;$('#labels').setAttribute('aria-pressed',String(labels));dirty=true}
 let overhead=false,previous=null
 function topView(){
  if(!overhead){
   previous=camera.position.clone().sub(orbit.target)
   camera.position.copy(orbit.target).add(V(0,Math.max(previous.length(),30),.001))
  }else camera.position.copy(orbit.target).add(previous)
  overhead=!overhead;orbit.update();dirty=true
 }
 function choose(i){
  overhead=false
  index=(i+presets.length)%presets.length
  let [name,x,y,z,a,b,c,f]=presets[index]
  camera.position.set(x,y,z);orbit.target.set(a,b,c)
  orbit.mouseButtons.LEFT=index===9?T.MOUSE.PAN:T.MOUSE.ROTATE
  orbit.touches.ONE=index===9?T.TOUCH.PAN:T.TOUCH.ROTATE
  orbit.maxDistance=index===9?y:610
  orbit.minDistance=index===9?y/24:.62
  $('#tip').textContent=index===9?'拖动平移 · Shift 拖动旋转 · 双指或滚轮缩放 · 0 复位':'拖动旋转 · 双指缩放 · F 俯看 · 左右切换 · Esc 返回'
  camera.fov=f;fit();orbit.update()
  $('#visitHere').textContent=index===10?'到门前':[0,1,9,30,31].includes(index)||index>=36?'打开地图':'到现场'
  $('#number').textContent=String(index+1).padStart(2,'0')
  $('#place').textContent=name;$('#labels').textContent=index===1?'标注':'楼名'
  buttons.forEach((button,j)=>{button.classList.toggle('active',j===index);button.setAttribute('aria-pressed',String(j===index))})
  buttons[index].scrollIntoView({block:'nearest',inline:'center'})
  dirty=true
 }
 function fit(){
  let aspect=innerWidth/innerHeight
  camera.fov=2*Math.atan(Math.tan(presets[index][7]*PI/360)*min(2.7,max(1,1.45/aspect)))*180/PI
  if(index===9)camera.fov=2*Math.atan(max(.536,.82/aspect))*180/PI
  if(index===1)camera.fov=2*Math.atan(max(.478,.82/aspect))*180/PI
  camera.updateProjectionMatrix();resize();dirty=true
 }
 function light(){
  day=1-day;climate(day,0,0);$('#light span').textContent=day?'黄昏':'日光';$('#light').setAttribute('aria-label',day?'切换至日光':'切换至黄昏');dirty=true
 }
 buttons=presets.map(([name],i)=>{
  let btn=document.createElement('button');btn.textContent=name;btn.onclick=()=>choose(i);$('nav').append(btn);return btn
 })
 $('#place').title='可在下方选择机位'
 $('#prev').onclick=()=>choose(index-1);$('#next').onclick=()=>choose(index+1);$('#light').onclick=light
 const show=()=>{document.body.classList.toggle('clean')}
 $('#hide').onclick=show
 let px=0,py=0
 $('#view').addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY})
 $('#view').addEventListener('pointerup',e=>{if(hypot(e.clientX-px,e.clientY-py)<4)document.body.classList.remove('clean')})
 addEventListener('resize',()=>{if(active)fit()})
 addEventListener('keydown',e=>{
  if(!active)return
  e.stopImmediatePropagation()
  keys[e.code]=1;if(e.repeat)return
  if(e.code==='KeyH')show()
  if(e.code==='KeyG')index===9?$('#back').click():choose(9)
  if(e.code==='KeyX')index===10?$('#back').click():choose(10)
  if(e.code==='KeyM')$('#visitHere').dispatchEvent(new Event('openmap'))
  if(e.code==='KeyF')topView()
  if(e.code==='KeyP')$('#shutter').click()
  if(['Equal','NumpadAdd','Minus','NumpadSubtract'].includes(e.code)){
   const offset=camera.position.clone().sub(orbit.target)
   camera.position.copy(orbit.target).addScaledVector(offset,['Equal','NumpadAdd'].includes(e.code)?.75:4/3)
   orbit.update();dirty=true
  }
  if(e.code==='KeyJ')choose(index===30?31:30)
  if(e.code==='KeyV')$('#back').click()
  if(e.code==='KeyL')$('#labels').click()
  if(e.code==='Escape')document.body.classList.contains('clean')?show():$('#back').click()
  if(e.code==='ArrowRight')choose(index+1)
  if(e.code==='ArrowLeft')choose(index-1)
  if(e.code==='KeyR')choose(index)
  if(e.code==='KeyT')light()
  if(['Digit0','Numpad0'].includes(e.code))choose(index)
  else if(e.code.startsWith('Digit'))choose(+e.code.slice(-1)-1)
 })
 addEventListener('keyup',e=>keys[e.code]=0)
 addEventListener('blur',()=>keys={})
 const move=V(),front=V(),right=V()
 let lastRender=-100
 function frame(ms){
  requestAnimationFrame(frame)
  if(!active||document.hidden||window.freeze)return
  const dt=clamp((ms-last)/1000,0,.065);t+=dt;last=ms
  const z=(keys.KeyW||0)-(keys.KeyS||0),x=(keys.KeyD||0)-(keys.KeyA||0),y=(keys.KeyE||0)-(keys.KeyQ||0)
  if(z||x||y){
   camera.getWorldDirection(front);right.crossVectors(front,camera.up).normalize()
   move.copy(front).multiplyScalar(z).addScaledVector(right,x);move.y+=y
   move.normalize().multiplyScalar((keys.ShiftLeft?42:clamp(camera.position.y*.28,6,25))*dt)
   camera.position.add(move);orbit.target.add(move);dirty=true
  }
  if(!dirty&&!drag&&ms-lastRender<(soft?250:65))return
  if(soft&&ms-lastRender<45)return
  let p=camera.position
  const near=clamp((p.y-ground(p.x,p.z))*.024,.14,5)
  if(abs(camera.near-near)>.008){camera.near=near;camera.updateProjectionMatrix()}
  p.y=max(.68+ground(p.x,p.z),p.y)
  orbit.update()
  scene.fog.density=.00143*(1-.76*smooth(135,385,p.y))
  uni.t.value=t;animateDetails(t)
  renderer.render(scene,camera);project();lastRender=ms;dirty=false
  $('#loading').hidden=true
 }
 requestAnimationFrame(frame)
 return {get index(){return index},enter(i=1){
  active=true;orbit.enabled=true;day=0;climate(0,0,0);$('#light span').textContent='日光'
  if(!labels)$('#labels').click()
  choose(i)
 },exit(){active=false;orbit.enabled=false;keys={};drag=false;document.body.classList.remove('clean');if(!canopy[0].visible)$('#trees').click()}}
}
