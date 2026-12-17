import plan from './assets/plan.webp'
import {clamp,hypot} from './engine.js'
import {approach} from './site.js'
const $=s=>document.querySelector(s)
export const places=[
 ['校门',0,...approach(0,15),493.7,-210],['家属区',0,354,-113.47,308,-73],['双塘转弯',0,224,-9,195,-43.5],['双亭曲桥',0,178,-1,190,-22],['林荫道',0,30,-67,-45,-67],['宿舍天桥',0,-157,-210,-160,-238],
 ['第一教学楼',1,156,34,145,-28],['第二教学楼',1,208,-103,197,-111],['第三教学楼',1,-108,-67,-108,-100],['第四教学楼',1,-200,0,-213,0],['图书馆',1,-181,-66,-180,-97],
 ['操场',2,46,11,-52,5],['篮球场',2,-120,6,-120,-18],['宿舍球场',2,-155,-284,-137,-287],
 ['第一二食堂',3,18.5,-157.16,5.75,-157.16],['二食堂',3,190,-182,209,-195],
 ...[[-12,-67,-12,-83],[63,-67,63,-83],[131,-90,126,-103],[172,-132,171,-143],[-19,-99,-19,-110],[29,-99,29,-110],[159,-192,159,-205],[104,-193,104,-207],[-127,-278,-123,-294],[-178,-266,-175,-297]].map((p,i)=>[(i+1)+'栋宿舍',4,...p])
]
export function atlas(player,go){
 const sheet=$('#sheet'),frame=$('#mapFrame'),img=$('#base'),r=$('#radar').getContext('2d')
 img.src=plan
 let zoom=1,dx=0,dy=0,w=1,h=1,filter=0,tilt=false
 const touches=new Map()
 const coord=(x,z)=>[(x+270)/860,(z+350)/500]
 function pin(el,x,z){
  let [u,v]=coord(x,z);el.style.left=u*w+'px';el.style.top=v*h+'px'
 }
 const cats=['全部','地标','教学','运动','食堂','宿舍']
 function paint(){
  const fw=frame.clientWidth,fh=frame.clientHeight
  w=Math.min(fw,fh*1.72)*zoom;h=w/1.72
  dx=w<=fw?(fw-w)/2:clamp(dx,fw-w,0);dy=h<=fh?(fh-h)/2:clamp(dy,fh-h,0)
  Object.assign(sheet.style,{width:w+'px',height:h+'px',transform:'translate('+dx+'px,'+dy+'px)'})
  pin($('#here'),player.x,player.z)
  let marked=[]
  for(let el of $('#dots').children){
   const [,cat,x,z]=places[+el.dataset.i]
   pin(el,x,z)
   const b=el.textContent.length*5.5+7,X=clamp(parseFloat(el.style.left),b+1,w-b-1),Y=clamp(parseFloat(el.style.top),13,h-13);el.style.left=X+"px";el.style.top=Y+"px"
   el.hidden=marked.some(([a,c,d])=>Math.abs(a-X)<b+d+3&&Math.abs(c-Y)<26)
   if(!el.hidden)marked.push([X,Y,b])
  }
 }
 function list(){
  $('#places').replaceChildren();$('#dots').replaceChildren()
  const q=$('#query').value.trim().replace(/^第?一二食堂$/,'第一二食堂').replace(/号楼|号宿舍/g,'栋').replace(/主楼/,'教学楼')
  const rows=places.map((row,i)=>({row,i})).filter(({row:[name,cat],i})=>(!filter||cat===filter-1)&&((/^\d+$/.test(q)&&Number(q)===i+1)||name.includes(q)||name.replace('第','').replace(/一|二|三|四/g,k=>String(1+'一二三四'.indexOf(k))).includes(q)||name==='双亭曲桥'&&/池|塘|亭|桥/.test(q)))
  for(let {row:[name,cat,x,z],i} of rows){
   const b=document.createElement('button'),dot=document.createElement('button')
   b.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b>'+name+'<span>'+Math.round(hypot(x-player.x,z-player.z))+' m　前往 →</span>'
   dot.textContent=name;dot.dataset.i=i;dot.onclick=b.onclick=()=>{if(!tilt)go(i)}
   $('#places').append(b);$('#dots').append(dot)
  }
  if(!rows.length)$('#places').textContent='没有找到地点，试试其他名称。'
  paint()
 }
 cats.forEach((c,i)=>{
  const b=document.createElement('button');b.textContent=c;b.onclick=()=>{filter=i;tilt=false;for(let a of $('#filters').children)a.classList.toggle('sel',a===b);list()};$('#filters').append(b)
 })
 $('#query').oninput=()=>{tilt=false;list()}
 function scale(f,x=frame.clientWidth/2,y=frame.clientHeight/2){
  const n=clamp(zoom*f,1,16)
  dx=x-(x-dx)*n/zoom;dy=y-(y-dy)*n/zoom;zoom=n;paint()
 }
 Array.from($('#zoom').children).forEach((b,i)=>b.onclick=()=>scale([1/1.55,0,1.55][i]))
 frame.onwheel=e=>{e.preventDefault();let box=frame.getBoundingClientRect();scale(e.deltaY<0?1.25:.8,e.clientX-box.left,e.clientY-box.top)}
 function gesture(){
  const [a,b]=touches.values()
  if(!b)return [...a,0]
  return [(a[0]+b[0])/2,(a[1]+b[1])/2,hypot(a[0]-b[0],a[1]-b[1])]
 }
 frame.onpointerdown=e=>{
  if(e.target.closest('#zoom')||touches.size>=2)return
  if(!touches.size)tilt=false
  touches.set(e.pointerId,[e.clientX,e.clientY])
  if(touches.size===2)tilt=true
 }
 frame.onpointermove=e=>{
  if(!touches.has(e.pointerId))return
  const [a,b,r]=gesture(),point=touches.get(e.pointerId)
  if(!tilt&&hypot(e.clientX-point[0],e.clientY-point[1])<5)return
  frame.setPointerCapture(e.pointerId);tilt=true
  touches.set(e.pointerId,[e.clientX,e.clientY])
  const [x,y,d]=gesture(),box=frame.getBoundingClientRect()
  dx+=x-a;dy+=y-b
  if(r>1)scale(d/r,x-box.left,y-box.top)
  else paint()
 }
 addEventListener('pointerup',end)
 addEventListener('pointercancel',end)
 function end(e){if(touches.delete(e.pointerId)&&!touches.size)setTimeout(()=>tilt=false,0)}
 function key(k){
  if(['Equal','NumpadAdd'].includes(k))scale(1.4)
  else if(['Minus','NumpadSubtract'].includes(k))scale(1/1.4)
  else if(['Digit0','Numpad0'].includes(k))scale(0)
  else return false
  return true
 }
 addEventListener('resize',()=>{if(!$('#atlas').hidden)paint()})
 function radar(){
  let {x,z,yaw}=player
  if(img.naturalWidth){
   r.fillStyle='#a9be84';r.fillRect(0,0,384,384)
   r.drawImage(img,192-(x+270)*2.65,192-(z+350)*2.65,860*2.65,500*2.65)
  }
  r.save();r.translate(192,192);r.rotate(yaw+Math.PI/2)
  r.beginPath();r.moveTo(0,-34);r.lineTo(22,23);r.lineTo(0,14);r.lineTo(-22,23);r.closePath()
  r.lineJoin='round';r.lineWidth=8;r.strokeStyle='white';r.stroke();r.fillStyle='#f44931';r.fill();r.restore()
  let nearest=places.reduce((a,b)=>hypot(x-a[2],z-a[3])<hypot(x-b[2],z-b[3])?a:b)
  let name=hypot(x-nearest[2],z-nearest[3])>45?'校园道路':nearest[0]
  if($('#area').textContent!==name)$('#area').textContent=name
 }
 return {key,open(){touches.clear();zoom=1;dx=dy=0;$('#query').value='';$('#filters button').click()},radar}
}
