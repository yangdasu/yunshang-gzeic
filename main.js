import * as T from 'three'
import {scene,camera,renderer,uni,mats,textures,V,col,clamp,smooth,lerp,rand,pick,sin,cos,sqrt,PI,abs,min,max,hypot,atan2,round,floor,tau,quad,box,pole,local,world,solid,hit,line,rect,wallSign,canvasTex,colliders,buildings,treeSpots,roads} from './engine.js'
import {section,preload,bake,quality,setQuality,climate,soft,resize} from './engine.js'
import {base,ground,school,drive,pondLink,revisedRoads} from './site.js'
import {architecture} from './architecture.js'
import {vegetation} from './green.js'
import {pond,animateDetails} from './pond.js'
import {sports} from './sports.js'
import {saveModel} from './export.js'
import {roam} from './roam.js'
import {inspect} from './inspect.js'
async function main(){
 await Promise.all([preload(),document.fonts.load('32px Ink')])
 base();architecture();section('Athletics');sports();section('Garden');vegetation();section('Bridge_and_fence');pond();bake()
 console.log('built',performance.now(),soft)
 window.shot=(x,y,z,X,Y,Z,f=55,t=0,w=0,s=0)=>{
 window.freeze=true;climate(t,w,s);camera.near=.15;camera.fov=f;camera.position.set(x,y,z);camera.lookAt(X,Y,Z);resize()
 animateDetails(1);renderer.render(scene,camera);console.log('frame',renderer.info.render.triangles,renderer.info.render.calls)
 }
 window.reviewGeom={roads,buildings,drive,pondLink,revisedRoads,treeSpots,profile:drive.map(([x,z])=>[x,z,ground(x,z)])};window.roadReview=()=>{
 let cuts=[]
 for(let {points,w,k} of roads){
  if(k!=='road')continue
  for(let j=1;j<points.length;j++){
   let [a,b]=points[j-1],[x,z]=points[j]
   let blocked=buildings.filter(o=>{for(let t=0;t<=1;t+=.01)if(hit(o,lerp(a,x,t),lerp(b,z,t),w*.5))return true})
   if(blocked.length)cuts.push([a,b,x,z,blocked.map(o=>[o.x,o.z])])
  }
 }
 return cuts
}
window.plan=(x=133,z=-101,w=960,h=540)=>{
 window.freeze=true;climate(0,0,0);scene.fog.density=.00012
 const top=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,2100)
 top.position.set(x,750,z);top.up.set(0,0,-1);top.lookAt(x,0,z)
 animateDetails(1);renderer.render(scene,top)
}
window.saveModel=saveModel;roam(inspect());window.ready=true
 const jump=Number(new URLSearchParams(location.search).get('view'))
 if(jump>0&&jump<=62){
  document.querySelector('#visit').click()
  document.querySelectorAll('nav button')[jump-1].click()
  document.querySelector('#labels').click()
 }

}
main()
