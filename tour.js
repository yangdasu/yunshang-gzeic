import {places} from './atlas.js'
import {ground} from './site.js'
import {clamp} from './engine.js'
// place index, focal point, camera offset in metres, campus note
const stops=[
 [0,[493.7,-8.35,-210],[30.51,1.55,-22.65],'从校门进校，沿家属区主路下行，前往双塘。'],
 [1,[346,1,-137],[40,22,36],'主路穿过家属区，转弯后通往教学区。'],
 [3,[190,-3,0],[43,24,26],'曲桥串起两座亭子，沿塘间小路可以走到第一教学楼。'],
 [6,[144,4,-4],[37,17,46],'从池岸望向第一教学楼，楼前小路与双塘相连。'],
 [7,[197,10,-111],[36,24,45],'第二教学楼位于双塘北侧，沿路可前往宿舍区。'],
 [11,[-3,2,0],[61,52,80],'从跑道上空俯瞰操场、球场和教学楼。'],
 [8,[-108,13,-99],[10,22,57],'第三教学楼面向操场一侧的林荫道。'],
 [10,[-183,16,-100],[24,26,55],'从图书馆入口台阶看向弧形侧翼。'],
 [9,[-213,13,1],[57,25,9],'沿第四教学楼前的步道往东走，就能到达篮球场。'],
 [14,[-5,21,-154],[38,33,39],'从上方看食堂入口、楼梯与相邻步道。'],
 [5,[-160,21,-239],[33,19,19],'天桥顺着地势爬升，连接高处的宿舍区。'],
 [15,[207,6,-198],[34,32,35],'二食堂外侧是沿坡道布置的绿化带。']
]
const el=id=>document.getElementById(id)
export function campusTour(){
 let active=false,index=0,theta=0,playing=true
 function update(){
  const [id,,,note]=stops[index]
  el('tourIndex').textContent='凯里校区　'+String(index+1).padStart(2,'0')+' / '+stops.length
  el('tourName').textContent=places[id][0];el('tourText').textContent=note
  el('tourGo').textContent=id===3?'到池边':'前往'+places[id][0]
  el('tourPlay').textContent=playing?'暂停环绕':'继续环绕'
 }
 function next(delta){index=(index+delta+stops.length)%stops.length;theta=0;update()}
 el('tourPrev').onclick=()=>next(-1);el('tourNext').onclick=()=>next(1)
 el('tourPlay').onclick=()=>{playing=!playing;update()}
 return {
  get active(){return active},get place(){return stops[index][0]},
  enter(id,p){
   if(id===undefined){
    const dist=([,[x,,z]])=>Math.hypot(x-p.x,z-p.z)
    id=stops.reduce((a,b)=>dist(a)<dist(b)?a:b)[0]
   }
   active=true;playing=true;el('tourBar').hidden=false;index=Math.max(0,stops.findIndex(s=>s[0]===id));next(0)
  },
  exit(){active=false;el('tourBar').hidden=true},
  next,
  draw(camera,dt){
   if(playing)theta+=dt*.135
   const [id,[x,y,z],[a,h,b]]=stops[index]
   const t=Math.sin(theta)*(id===0?.26:id===3?.48:.58)
   const u=x+a*Math.cos(t)-b*Math.sin(t),v=z+b*Math.cos(t)+a*Math.sin(t)
   camera.position.set(u,Math.max(y+h,ground(u,v)+2.5),v)
   camera.lookAt(x,y-(camera.aspect<.8?7:4),z)
   camera.fov=clamp((id===0?46:55)+Math.max(0,1-camera.aspect)*51,40,87)
   camera.near=.14;camera.updateProjectionMatrix()
  }
 }
}
