import * as T from 'three'
import {renderer,clamp,quality,setQuality} from './engine.js'
const $=s=>document.querySelector(s)
export function portraits(crew){
 const stage=new T.Scene(),cam=new T.OrthographicCamera(-.76,.76,1.12,-1.12,.1,10)
 cam.position.set(0,1.24,-5);cam.lookAt(0,.99,0)
 const key=new T.DirectionalLight(16774367,2.1),rim=new T.DirectionalLight(15201535,2.2)
 key.position.set(3,5,-4);rim.position.set(-3,4,2)
 stage.add(key,rim,new T.HemisphereLight(16775935,16770516,1.85))
 const width=304,height=448,canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d'),frame=ctx.createImageData(width,height)
 const rgba=new Uint8Array(frame.data.length)
 const target=new T.WebGLRenderTarget(width,height,{colorSpace:T.SRGBColorSpace})
 const prev=renderer.getRenderTarget(),alpha=renderer.getClearAlpha()
 try{
  renderer.setRenderTarget(target);renderer.setClearAlpha(0)
  return crew.map(({rig})=>{
   // Render the real skeleton at its native scale before placing it in the campus.
   const root=rig.children[0]
   stage.add(root)
   try{renderer.render(stage,cam)}finally{rig.add(root)}
   renderer.readRenderTargetPixels(target,0,0,width,height,rgba)
   for(let y=0;y<height;y++)frame.data.set(rgba.subarray(y*width*4,(y+1)*width*4),(height-1-y)*width*4)
   ctx.putImageData(frame,0,0)
   return canvas.toDataURL()
  })
 }finally{
  renderer.setRenderTarget(prev);renderer.setClearAlpha(alpha);target.dispose()
 }
}
export function environment(p,storage,weather,save){
 const opt={minutes:null,rate:0,cycle:false,volume:30,music:true}
 try{
  const stored=JSON.parse(localStorage.getItem(storage+'-env')||'{}')
  // Older builds also saved the untouched 35% / off defaults with weather settings.
  if(!stored.audioChosen&&stored.music===false&&stored.volume===35){
   delete stored.music;delete stored.volume
  }
  Object.assign(opt,stored)
  if([0,1,2].includes(opt.quality))setQuality(opt.quality)
 }catch{}
 function store(){try{localStorage.setItem(storage+'-env',JSON.stringify(opt))}catch{}}
 function load(has){
  if(!Number.isFinite(opt.minutes))opt.minutes=[720,1110,1320][p.day]
  if(opt.saved)Object.assign(p,opt.saved)
  weather()
 }
 function change(){
  opt.saved={day:p.day,season:p.season,sky:p.sky}
  store();weather();save()
 }
 let audio,volume,timer,note=0
 function sound(){
  if(!opt.music){clearInterval(timer);timer=null;audio?.suspend();return}
  if(!audio){
   const A=window.AudioContext||window.webkitAudioContext
   if(!A)return
   audio=new A();volume=audio.createGain();volume.connect(audio.destination)
  }
  audio.resume().catch(()=>{});volume.gain.value=opt.volume*.00086
  if(timer)return
  // A short original pentatonic loop rendered locally.
  const score=[64,67,69,0,71,69,67,62,64,0,62,59,57,0,0,0,60,64,67,0,69,72,71,67,64,62,60,59,60,0,0,0]
  function play(key,level,duration){
   if(!key||document.hidden)return
   const voice=audio.createOscillator(),envelope=audio.createGain(),t=audio.currentTime
   voice.type='triangle';voice.frequency.value=440*2**((key-69)/12)
   envelope.gain.setValueAtTime(.0001,t);envelope.gain.linearRampToValueAtTime(level,t+.032)
   envelope.gain.exponentialRampToValueAtTime(.0001,t+duration)
   voice.connect(envelope);envelope.connect(volume);voice.start(t);voice.stop(t+duration)
  }
  timer=setInterval(()=>{
   if(note%4===0)play([48,43,45,41,48,45,43,48][note/4],.7,1.9)
   play(score[note],1,1.35);note=(note+1)%score.length
  },333)
 }
 function startAudio(){
  if(opt.music&&audio?.state!=='running')sound()
 }
 for(const event of ['pointerdown','pointerup','keydown'])document.addEventListener(event,startAudio,{capture:true})
 function setTime(minutes){
  opt.minutes=minutes
  const day=minutes<330||minutes>=1200?2:minutes<425||minutes>=1050?1:0
  p.day=day
 }
 function display(){
  const m=Math.floor(opt.minutes)
  return [Math.floor(m/60),m%60].map(x=>String(x).padStart(2,'0')).join(':')
 }
 function open(root){
  const block=html=>{const el=document.createElement('div');el.className='environment';el.innerHTML=html;root.append(el)}
  function row(title,options,selected,fn){
   const el=document.createElement('div');el.className='choice';el.innerHTML='<b>'+title+'</b>'
   options.forEach((text,i)=>{
    const b=document.createElement('button');b.textContent=text
    b.classList.toggle('sel',i===selected)
    b.onclick=()=>{fn(i);for(const child of el.querySelectorAll('button'))child.classList.toggle('sel',child===b);change()}
    el.append(b)
   })
   root.append(el)
  }
  row('季节',['春','夏','秋','冬'],(p.season+1)%4,i=>p.season=(i+3)%4)
  row('天气',['晴朗','小雨','飘雪'],p.sky,i=>p.sky=i)
  block('<label for="clTime">校园时间</label><input type="range" id="clTime" min="0" max="1439"><output id="clRead"></output>')
  const update=()=>{$('#clTime').value=opt.minutes;$('#clRead').textContent=display()}
  update()
  $('#clTime').oninput=e=>{setTime(+e.target.value);update();change();root.querySelectorAll('.presets button').forEach(b=>b.classList.remove('sel'))}
  row('时段',['清晨','日光','黄昏','夜晚'],[370,720,1110,1320].indexOf(opt.minutes),i=>{setTime([370,720,1110,1320][i]);update()})
  root.lastChild.classList.add('presets')
  row('流速',['暂停','1×','60×','360×'],[0,1,60,360].indexOf(opt.rate),i=>opt.rate=[0,1,60,360][i])
  row('画质',['流畅','均衡','高清'],quality,i=>{setQuality(i);opt.quality=i})
  block('<label><input type="checkbox" id="cycle">每天换季</label>')
  block('<label><input type="checkbox" id="music">背景音乐</label><input type="range" id="volume" aria-label="音量"><output id="level"></output>')
  for(const id of ['cycle','music']){
   const box=$('#'+id);box.checked=opt[id]
   box.onchange=()=>{opt[id]=box.checked;if(id==='music'){opt.audioChosen=true;sound()}store()}
  }
  $('#volume').value=opt.volume;$('#level').textContent=opt.volume+'%'
  $('#volume').oninput=e=>{opt.volume=+e.target.value;$('#level').textContent=opt.volume+'%';store();if(opt.music)sound()}
 }
 let last=0
 function tick(dt){
  if(!opt.rate)return
  const next=opt.minutes+dt*opt.rate/60,old=p.day
  if(next>=1440&&opt.cycle)p.season=(p.season+1)%4
  setTime(next%1440)
  last+=dt
  if(old!==p.day||next>=1440||last>5){last=0;change()}
  else if(Math.floor(next)!==Math.floor(next-dt*opt.rate/60))weather()
 }
 return {load,open,tick,opt,store,display}
}
