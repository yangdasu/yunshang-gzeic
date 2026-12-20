import {nearWall} from './perimeter.js'
import {infill} from './infilling.js'
import * as T from 'three'
import {scene,camera,renderer,uni,mats,textures,V,col,clamp,smooth,lerp,rand,pick,sin,cos,sqrt,PI,abs,min,max,hypot,atan2,round,floor,tau,quad,box,pole,local,world,solid,hit,line,rect,wallSign,canvasTex,colliders,buildings,treeSpots,roads} from './engine.js'
import {inkWalks,revisedRoads} from './site.js'
import {oldLanes,oldFootprints} from './planting.js'
import {ground,shadow,approach,gateAngle,beijing,drive} from './site.js'
import {lampPools} from './engine.js'
const movedTrees=[];let omitted=0,plantingRoads,plantingBuildings
function revisedClearance(x,z){
 return buildings.some(o=>hit(o,x,z,1.2))||roads.some(({points,w,k})=>(inkWalks.includes(points)||revisedRoads.slice(3,6).some(r=>r[1]===points)||points[0][0]===-47||points[0][0]===10&&points[0][1]===-176.34||points[0][0]===41&&points[1][0]===189)&&points.slice(1).some(([u,v],i)=>{
  const [a,b]=points[i],l=u-a,m=v-b,t=clamp(((x-a)*l+(z-b)*m)/(l*l+m*m))
  return hypot(x-a-l*t,z-b-m*t)<w/2+.75
 }))
}
const noise=(x,z)=>.5+.5*sin(13.89*x+43.62*z)
function limb(x,y,z,X,Y,Z,r,R){
 const angle=atan2(Z-z,X-x),pitch=atan2(hypot(X-x,Z-z),Y-y)
 const ring=(x,y,z,r,t)=>{
  const u=cos(t)*r*cos(pitch),v=r*sin(t)
  return [x+u*cos(angle)-v*sin(angle),y-cos(t)*r*sin(pitch),z+u*sin(angle)+v*cos(angle)]
 }
 for(let i=0;i<5;i++){
  const a=i*tau/5,b=(i+1)*tau/5
  quad(ring(x,y,z,r,b),ring(x,y,z,r,a),ring(X,Y,Z,R,a),ring(X,Y,Z,R,b),0x6c5741,'flat',1,1,.72)
 }
}
function shiftFromWall(x,z){
 for(let r=1.2;r<12;r+=.8)for(let j=0;j<20;j++){
  const a=x+r*cos(j*2.4),b=z+r*sin(j*2.4)
  if(nearWall(a,b,1.12)||onRoad(a,b,1.65)||revisedClearance(a,b)||a>165&&a<234&&b>0&&b<49)continue
  if(colliders.some(o=>hit(o,a,b,1.25))||roads.some(({points,w})=>w<10&&points.slice(1).some(([u,v],i)=>{
   const [X,Z]=points[i],dx=u-X,dz=v-Z,t=clamp(((a-X)*dx+(b-Z)*dz)/(dx*dx+dz*dz))
   return hypot(a-X-dx*t,b-Z-dz*t)<w/2+.7
  })))continue
  return [a,b]
 }
 return null
}
function crown(x,y,z,w,h,kind,tint,n=3){
 // Intersecting branches in world space with alpha-tested individual leaf sprays.
 for(let i=0;i<n;i++){
  let a=i*PI/n+.45+noise(x,z)*1.74,dx=w*.5*cos(a),dz=w*.5*sin(a),s=rand(.77,1.08)
  quad([x-dx,y-h*.51,z-dz],[x+dx,y-h*.51,z+dz],[x+dx*s,y+h*.54,z+dz*s],[x-dx*s,y+h*.54,z-dz*s],tint,kind,1,1,.6)
 }
 if(n>1){
  let r=w*.327
  quad([x-r,y-.21*h,z+r],[x+r,y+.37*h,z+r],[x+r,y+.36*h,z-r],[x-r,y-.19*h,z-r],tint,kind)
 }
}
function onRoad(x,z,margin=.47){
 return plantingRoads.some(({points,w,k})=>k==='road'&&points.slice(1).some(([u,v],i)=>{
  let [a,b]=points[i],l=u-a,m=v-b,t=clamp(((x-a)*l+(z-b)*m)/(l*l+m*m))
  return hypot(x-a-l*t,z-b-m*t)<w/2+margin
 }))
}
// Include the light-weight hillside trees when spacing new canopies.
const canopyCenters=[]
function tree(x,z,H=rand(7.5,12),type=0,far=false,planted=false){
 if(!planted&&(x>-45&&x<36&&z>-178&&z<-124)||(x>-202&&x<-159&&z>-112&&z<-64)||(x>-204&&x<-87&&z<-258&&z>-323)||(abs(z+157)<10&&x>34&&x<124)||(x<-135&&x>-205&&z<-258&&z>-312)||abs(x+160)<6&&z<-206&&z>-269||(x>96&&x<128&&z>-58&&z<40)||(z<-187&&z>-202&&(abs(x-99)<4.8||abs(x-155)<4.8))||onRoad(x,z,z>53&&z<72?1.45:.47)||x>159&&x<225&&z>-44&&z<50||plantingBuildings.some(o=>hit(o,x,z,1.2)))return
 let h=H*.75,w=H*rand(.66,.93),y=ground(x,z),r=H*.018
 if(type===2){w*=.68;h=H*.9}
 canopyCenters.push([x,z,w*.45])
 if(revisedClearance(x,z)){
  // Consume the same material, twig and canopy samples as the skipped tree.
  for(let i=0;i<2+(far?2:7+(type===2?0:8));i++)rand()
  if(!far){omitted++;movedTrees.push([x,z,H,type])}
  return
 }
 if(nearWall(x,z)){
  const pos=shiftFromWall(x,z)
  if(!pos){
   for(let j=0;j<2+(far?2:7+(type===2?0:8));j++)rand()
   return
  }
  x=pos[0];z=pos[1];y=ground(x,z)
 }
 let tint=col(pick([0xdee8ca,0xd4e891,0xb7d2c2,0xd1d599,0xaec99c,0xe5edb4])).multiplyScalar(rand(.78,1.25))
 if(type===3)tint=col(0xfde9a2)
 if(far&&x>=-287&&x<=612&&z>=-334&&z<=139){
  // Two tapered faces anchor the distant canopies.
  for(let [a,b] of [[r,0],[0,r]])quad([x-a,y-.25,z-b],[x+a,y-.25,z+b],[x+a*.47,y+H*.6,z+b*.47],[x-a*.47,y+H*.6,z-b*.47],0x65594a)
 }else if(!far){
  // Use the terrain shadow atlas to keep contact shadows on the slope.
  const phase=noise(x,z)*tau,paint=1.12+.18*noise(z,x),trunk=r*1.19
  pole(x,y-.33,z,trunk*1.25,H*.54+.33,0x67523f,r*.52,8)
  pole(x,y-.22,z,trunk*1.35,paint+.22,0xe5e1ce,trunk*1.2,8)
  pole(x,y+paint,z,trunk*1.205,.046,0xbeb8a0,trunk*1.16,8)
  const street=H>10&&onRoad(x,z,4.1)
  const start=street?max(H*.235,2.95):H*.235
  for(let i=0;i<4;i++){
   const a=phase+i*2.4+rand()*.55,b=y+start+H*i*.033
   const xx=x+sin(a)*w*.29,zz=z+cos(a)*w*.29
   const X=lerp(x,xx,.49),Z=lerp(z,zz,.49),Y=lerp(b,y+H*.65,.41)
   limb(x,b,z,X,Y,Z,r*.77,r*.5)
   limb(X,Y,Z,xx,y+H*.63,zz,r*.51,r*.14)
   if(type!==2&&i%2===0)crown(xx,y+H*rand(.535,.72),zz,w*rand(.49,.70),h*.57,'leaf1',tint.clone().multiplyScalar(.86+.18*noise(xx,zz)),2)
  }
  if(type!==2)for(let i=0;i<2;i++){
   const sun=tint.clone().multiplyScalar(1.14)
   const a=phase+1.61*i,X=x+sin(a)*w*.22,Z=z+cos(a)*w*.22
   const s=w*(.24+noise(X,Z)*.067),Y=y+H*(.74+.047*i)
   quad([X-s,Y-h*.19,Z-s*.38],[X+s,Y-h*.23,Z+s*.38],[X+s*.8,Y+h*.29,Z+s*.44],[X-s*.8,Y+h*.26,Z-s*.44],sun,'leaf0',1,1,.79)
   quad([X+s*.56,Y-h*.2,Z-s],[X-s*.56,Y-h*.19,Z+s],[X-s*.5,Y+h*.25,Z+s*.8],[X+s*.5,Y+h*.3,Z-s*.8],sun,'leaf1',1,1,.81)
  }
  solid(x,y,z,r*1.45,H*.5,r*1.45,false)
  treeSpots.push([x,z,w*.38])
 }
 crown(x,y+H-h*.45,z,w,h,'leaf'+(type%3),tint,far?2:3)
}
function bush(x,z,r=.98){
 if((x>-45&&x<36&&z>-178&&z<-124)||(x>-202&&x<-159&&z>-112&&z<-64)||(x>-204&&x<-87&&z<-258&&z>-323)||(abs(z+157)<10&&x>34&&x<124)||(x<-135&&x>-205&&z<-258&&z>-312)||abs(x+160)<6&&z<-206&&z>-269||(x>96&&x<128&&z>-58&&z<40)||(z<-187&&z>-202&&(abs(x-99)<4.8||abs(x-155)<4.8))||onRoad(x,z,z>53&&z<72?1.45:.47)||x>159&&x<225&&z>-44&&z<50||plantingBuildings.some(o=>hit(o,x,z,1.2)))return
 if(revisedClearance(x,z)){rand();rand();rand();return}
 const y=ground(x,z)
 crown(x,y+r*.48,z,r*1.8,r*1.33,'leaf0',col(pick([0xf4ee92,0xbce376,0xaad683,0xc0daa1])),2)
}
function lamp(x,z,a=0,banners=false){
 if(onRoad(x,z)||revisedClearance(x,z))return
 lampPools.push([x+cos(a)*1.44,z+sin(a)*1.44,7.85])
 local(x,ground(x,z),z,a,()=>{
  pole(0,-.22,0,.248,.42,0x687476,.235,8)
  pole(0,.69,0,.146,.069,0xd7b682,.146,8)
  pole(0,0,0,.18,.75,0x2d4556,.12)
  pole(0,.6,0,.094,5.75,0x374858,.058)
  box(.32,6.27,0,.93,.092,.13,0x374858)
  box(.79,6.35,0,.51,.096,.52,0x304755)
  box(.79,6.11,0,.34,.25,.35,0xffe6ac,'lit')
  for(const s of [-1,1])box(.79+s*.177,6.073,0,.027,.29,.408,0x314555)
  box(.79,6.06,0,.423,.047,.427,0x314555)
  quad([0,5.79,-.03],[.52,6.26,-.03],[.425,6.26,-.03],[0,5.91,-.03],0x52626a)
  if(banners){
   for(let s of [-1,1]){
    box(s*.46,5.41,0,.96,.046,.063,0x65717a)
    box(s*.51,3.59,0,.75,1.81,.049,0xb42724)
    for(let side of [-1,1]){
     box(s*.51,3.78,side*.035,.73,.059,.029,0xf3b45d)
     for(let j=0;j<4;j++){
      const u=s*.51,y=5.1-j*.296,d=.105,z=side*.035
      quad([u-d,y,z],[u,y+d,z],[u+d,y,z],[u,y-d,z],0xf3b754)
      quad([u-d*.58,y,z*1.1],[u,y+d*.58,z*1.1],[u+d*.58,y,z*1.1],[u,y-d*.58,z*1.1],0x9a2c25)
     }
    }
   }
  }
 })
}
function bench(x,z,a){
 local(x,ground(x,z)+.12,z,a,()=>{
  for(let j=0;j<4;j++)box(0,.44,.17*j-.22,2.4,.09,.14,0xb47744)
  for(let j=0;j<3;j++)box(0,.6+j*.19,-.29,2.4,.15,.07,0xba7745)
  for(let s of [-1,1]){
   box(s*.9,0,0,.12,.48,.41,0x48515a);box(s*.9,.4,-.31,.1,.79,.07,0x48515a)
  }
  solid(0,0,0,2.4,1,.65,false)
 })
}
function beds(x,z,w,d,a=0){
 local(x,z===-73.45?4.03:ground(x,z)+.11,z,a,()=>{
  box(0,-1,0,w,1.27,d,0xcac1b1,'wall');box(0,.26,0,w-.22,.05,d-.22,0x516331)
  for(let i=-w/2+.24;i<w/2;i+=.57)for(let j=-d/2+.24;j<d/2;j+=.63){
   let y=rand(.48,.78)
   crown(i,y,j,1.31,1,'leaf1',0xcbe785,2)
   for(let v=0;v<4;v++){
    let x=i+rand(-.32,.32),z=j+rand(-.25,.25),r=rand(.055,.108),h=y+rand(.18,.39)
    let c=pick([0xff7855,0xf23964,0xffe19d,0xffb4bb])
    quad([x-r,h-r,z+r],[x+r,h-r,z+r],[x+r,h+r,z-r],[x-r,h+r,z-r],c)
   }
  }
 })
}
export function fillGaps(){
 infill(canopyCenters,tree)
 // Keep the crossings clear of the low, staggered hedging.
 for(const [a,b,u,v] of [[-136,71,-101,71],[-84,70,-7,69],[7,69,54,67.8],[-143,-62,-122,-62],[-113,-62,-101,-62],[-84,-62,-68,-62],[-55,-62,19,-62],[31,-62,80,-62],[471,-201,415,-162],[396,-149,368,-130]]){
  const n=Math.ceil(hypot(u-a,v-b)/.72)
  for(let i=0;i<=n;i++){
   const x=lerp(a,u,i/n),z=lerp(b,v,i/n)
   if(nearWall(x,z,.67)||onRoad(x,z,.92)||revisedClearance(x,z)||colliders.some(o=>hit(o,x,z,.61)))continue
   const r=noise(x,z),h=.72+.28*r
   crown(x,ground(x,z)+h*.46,z,1.7,h*1.45,'leaf1',r>.85?0xd5e881:0xbad879,2)
  }
 }
}
export function vegetation(){
 plantingBuildings=buildings.filter(o=>o.x!==-135.65&&o.x!==-5.6).concat(oldFootprints)
 plantingRoads=roads.filter(({points:p})=>!inkWalks.includes(p)&&!revisedRoads.slice(3,6).some(r=>r[1]===p)&&![-219.2,-126.8,-126,-47,41,97].includes(p[0][0])&&!(p[0][0]===-53&&p[0][1]===-215)&&!(p[0][0]===-153&&p[1][0]===-126)).concat(oldLanes)
 for(let s of [-1,1]){
  for(let x=-84;x<90;x+=9){
   tree(x+rand(-.8,.8),s*56.1,rand(6,9),pick([0,2,2,1]))
   if(s<0&&x%3===0&&abs(x+60)>8&&abs(x-25)>8)for(let j=1;j<=6;j++)bush(x+j,s*55.9,rand(.7,1.26))
  }
  for(let x=-157;x<144;x+=10){
   if(abs(x+108)<22||abs(x+60)<6||abs(x-90)<5||abs(x-126)<9)continue
   tree(x,-67+6.6*s,rand(7.3,12.5),pick([0,1,2]))
   if((x+157)%20===0)lamp(x+4,-67+5.33*s,s>0?-PI/2:PI/2,true)
  }
  for(let z=-49;z<52;z+=8){
   if(z<-32||z>32||s>0)tree(s*88,z,rand(6,8),2)
   if(abs(z-3)>4&&z<47)tree(156+s*7.31,z,s<0?rand(4.2,5.1):rand(8,11),pick([0,1]))
  }
  for(let z=-53;z<26;z+=17){lamp(156+s*5.19,z,s>0?PI:0,true)}
  for(let z=-49;z<=45;z+=16){if(s>0)continue;bench(156+s*5.95,z,s>0?PI/2:-PI/2)}
  if(s===1)for(let x=-139;x<133;x+=9)tree(x,(x<-75?69:66.8)+rand(-1,1),rand(7,12),pick([0,2,1]))
  for(let z=-52;z<26;z+=6){
   tree(156+s*rand(14,32),z,rand(7,12),pick([1,0,3]));bush(156+s*rand(9,14),z,1.46)
  }
  beds(156+s*7.29,21,10,1.77,PI/2);beds(-108+s*16.6,-73.45,11.2,1.38)
  
 }
 for(let x=-193;x<=-154;x+=6)for(let z of [-44,-20,22,41]){
  if(x>-179&&abs(z)<23)continue
  tree(x+rand(-1,1),z+rand(-2,2),rand(7,11),pick([0,1,2]))
 }
 for(let z of [-13,12,24,35])tree(-185,z,rand(8,11),0)
 for(let z=-45;z<51;z+=9){tree(-147,z,rand(8,12),0);tree(-170,z,rand(9,15),1)}
 for(let x=-72;x<86;x+=17)if(abs(x+60)>5&&abs(x-25)>5){bench(x,-59,0);lamp(x,-59,-PI/2)}
 for(let x=-146;x<93;x+=18){if(x>-152&&abs(x+108)>24&&abs(x+62)>4)bench(x,-74,0)}
 for(let z=-54;z<34;z+=13)lamp(98,z,PI)
 for(let x=-83;x<-6;x+=20)beds(x,x<-75?68.4:65.5,9,1.68)
 for(let x=-152;x<93;x+=11)lamp(x,x<-75?67.5:65.2,PI/2)
 // Staggered shade trees along the annotated ascent. Leave the lanes and pond clear.
 let run=0,station=15
 for(let i=1;i<drive.length;i++){
  let [x,z]=drive[i-1],[u,v]=drive[i],l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l
  for(;station<run+l;station+=7.8){
   for(let side of [-1,1]){
    let t=station-run+(side===1?1.9:0),off=side*rand(5.6,6.35)
    let a=x+dx*t-dz*off,b=z+dz*t+dx*off
    if(a<143||a<227&&a>166&&b>-46&&side===-1||a>216&&a<231&&b>-9)continue
    tree(a,b,rand(11.9,15.3),pick([0,1]))
    if(side===1&&round((station-15)/7.8)%3===1)lamp(a+dx*2.8,b+dz*2.8,atan2(dz,dx)-PI/2,true)
   }
  }
  run+=l
 }
 // Garden beds outside the gate.
 for(let side of [-1,1]){
  {
   const v=-9
   let [x,z]=approach(side*7.4,v)
   tree(x,z,rand(7,11),pick([0,1,2]))
   if(round(v)%3===0)lamp(...approach(side*5.6,v),gateAngle+(side>0?PI:0),true)
  }
  for(let v=6;v<42;v+=.69){
   let [x,z]=approach(side*5.13,v)
   crown(x,ground(x,z)+.65,z,1.5,1.12,'leaf0',side<0?0xc4e976:0xccab67,3)
   if(v<34){
    let [a,b]=approach(side*6.6,v)
    crown(a,ground(a,b)+1.06,b,2.64,1.82,'leaf1',v%11>4?0xd68172:0xcbe87d,3)
   }
  }
  for(let v of [7,18,27]){
   let [a,b]=approach(side*(v===7?10:11.6),v)
   if(side===1||v<19)tree(a,b,rand(8,12),pick([0,1]))
  }
  for(let v of [10,23]){
   let [x,z]=approach(side*(v===10?7.8:12.6),v)
   pole(x,ground(x,z),z,.27,12,0x514338,.06,7)
   for(let i=0;i<10;i++){
    let r=9.3-i*.71
    crown(x,ground(x,z)+4+i*1.16,z,r,3.6,'leaf2',0x608c79,5)
   }
  }
 }
 for(let i=1;i<beijing.length;i++){
  let [x,z]=beijing[i-1],[u,v]=beijing[i],l=hypot(u-x,v-z),c=(u-x)/l,d=(v-z)/l
  for(let t=3;t<l;t+=8)for(let s of [-1,1]){
   let a=x+t*c-s*d*11,b=z+t*d+s*c*11
   if(a>505&&s<0)continue
   tree(a,b,rand(5.5,8.6),2)
   if(t%24===3)lamp(a+2*c,b+2*d,atan2(d,c)-s*PI/2)
  }
 }
 for(let s of [-1,1])for(let v of [11,17,24,30]){
  if(v===30&&s===-1)continue
  let [x,z]=approach(s*7.6,v)
  pole(x,ground(x,z),z,.095,2.95,0x655048,.052)
  for(let i=0;i<14;i++){
   let a=i*2.4
   crown(x+cos(a)*rand(.32,1.76) ,ground(x,z)+2.7+rand(-.5,1.4),z+sin(a)*1.41,rand(1.3,2.8),1.53,'leaf1',pick([0xff465b,0xfc5573,0xff9481]),3)
  }
 }
 for(let i=0;i<600;i++){
  let x=rand(290,580),z=rand(-303,-45)
  if((x>454&&z>-241&&z<-152)||abs(.6*(x-485)+.8*(z+205))<11)continue
  tree(x,z,rand(7,16),pick([0,1,2]),i>160)
 }
 for(let x=-139;x<51;x+=10)tree(x,-134,rand(7,10),rand()<.4?2:0)
 for(let x=-136;x<198;x+=9){
  if(x>48&&x<113)continue
  tree(x,-183+rand(-1,1),rand(6,12),pick([3,0,2]))
 }
 for(let i=0;i<34;i++){
  let a=i*tau/34,x=74+cos(a)*31,z=-157+sin(a)*23
  if(i%5!==1){tree(x,z,rand(5,9),i%4===0?2:1);bush(x+1,z+1,1.42)}
 }
 for(let x=-115;x<93;x+=12)tree(x,-103,rand(7,12),0)
 for(let i=0;i<150;i++){
  let x=rand(195,365),z=rand(-119,-14)
  if((x-205)*.6+z<-23||z>-.65*(x-242))tree(x,z,rand(7,13),pick([0,2,1]))
 }
 for(let i=0;i<1380;i++){
  let x=rand(-244,386),z=rand(-336,53)
  if((x>-177&&x<192&&z>-128)||(x>62&&x<86&&z<-142&&z>-181)||z<-201&&x>0&&x<137)continue
  if(plantingBuildings.some(o=>hit(o,x,z,2.5))||plantingRoads.some(({points,w})=>points.slice(1).some(([u,v],i)=>{let [a,b]=points[i],l=u-a,m=v-b,t=clamp(((x-a)*l+(z-b)*m)/(l*l+m*m));return hypot(x-a-l*t,z-b-m*t)<w/2+1.3})))continue
  let back=i>220
  if(z<-125&&z>-200&&x>12&&x<133)back=false
  tree(x,z,rand(6.5,14),pick([0,1,2,3]),back)
 }
 for(let i=0;i<950;i++){
  let a=rand(3.2,6.25),r=rand(274,509)
  tree(cos(a)*r,sin(a)*r,rand(11,26),pick([0,1,2]),true)
 }
 for(let i=0;i<155;i++)tree(rand(227,392),rand(-34,61),rand(8,19),pick([0,1,2]),true)
 for(let x=167;x<226;x+=6)tree(x,-46+rand(-2,1),rand(8,13),pick([0,1,2]))
 for(let z=-42;z<12;z+=5)tree(228+rand(-2,2),z,rand(9,14),1)
 for(let i=0;i<78;i++){
  let x=rand(189,224),z=rand(-43,-10)
  if(z>(x-186)*.91-41||x>210&&z>-16||onRoad(x,z,4.6))continue
  crown(x,ground(x,z)+rand(2.7,4),z,rand(3,6),rand(4,6),'leaf1',pick([0xc8d984,0x9cc990,0x91af79]),3)
 }
 for(let x=164;x<201;x+=6)tree(x,53-.3*(x-164),rand(6,10),2)
 for(let z=-39;z<44;z+=7)if(abs(z-3)>6)tree(164,z,rand(8,12),1)
 for(let x=166;x<201;x+=7)if(abs(x-177)>3)bench(x,-4,PI)
 for(let z=-36;z<=40;z+=11)if(abs(z-3)>6)lamp(162.5,z)

 for(let x=-142;x<89;x+=1.5){
  if(abs(x+94)>4&&abs(x)>3)bush(x,64.4,1.03)
 }
 for(let z=-47;z<=40;z+=4.7){
  if(abs(z)>4&&abs(z-20)>6){
   bush(148.2,z,.95)
   pole(148.6,ground(148.6,z),z,.039,.49,0x445657)
   pole(148.6,ground(148.6,z)+.47,z,.156,.25,0xffedd6,.125,9,'lit')
  }
 }
 for(let i=0;i<690;i++){
  let x=rand(-277,306),z=rand(91,164)
  tree(x,z,rand(9,24),pick([1,2,3]),true)
 }
 for(const [x,z,h] of [[24.45,-156.87,4.43],[31.39,-151.47,4.32],[-32,-173.46,7.7],[-26.5,-175.8,4.92],[-11,-178.3,5.2],[-2,-177.5,4.87],[22,-176.25,9.6],[27,-174.6,10.2],[34,-172.7,10.6]])tree(x,z,h,1,false,true)
 plantOpenGround()
}

function plantOpenGround(){
 // Centre, planting radii, mature height and target count. Smaller trees near dorm windows.
 const groves=[
  [66,-164,15,16,8,8],[76,-136,22,15,8,10],[111,-151,14,30,10,9],
  [123,-124,17,14,8,7],[53,-117,22,8,7,5],[157,-167,27,13,8,7],
  [-29,-121,25,6,6.5,6],[19,-120,22,6,6.5,6],[-51,-85,7,11,7.5,4],
  [-49,-113,6,13,8,4],[7,-94,46,3,6,8],[62,-94,34,3,6,6],
  [135,-229,48,8,10,9],[220,-205,25,19,11,10],
  [-194,-229,26,17,10,8],[-233,-192,22,26,10,11],
  [-233,-70,25,22,10,10],[-245,-15,18,53,12,15],[-236,54,23,24,12,11],
  [-194,74,34,19,11,18],[-139,83,31,10,10,9],[-73,77,34,7,9,8],
  [179,-85,17,11,7,5],[241,-101,21,17,10,8],[306,-121,18,20,9,7],
  [345,-144,20,17,9,7],[424,-173,24,15,9,8],[260,-58,19,23,10,9],
  [69,-150,19,27,6,12],[110,-153,9,20,6,6],[-41,-133,11,24,7,6],
  [-210,-144,16,9,7,5],[-184,-184,10,25,8,6],[193,-56,22,9,7,5]
 ]
 // Wide paved aprons are rectangular. Test those as rectangles rather than round road ends.
 const segments=[]
 for(const {points,w,k} of plantingRoads)for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[u,v]=points[i],dx=u-a,dz=v-b,len=hypot(dx,dz)
  if(len)segments.push([a,b,dx/len,dz/len,len,w/2,k==='pave'&&w>=10])
 }
 function clear(x,z,h){
  const r=h*.38
  if(plantingBuildings.some(o=>hit(o,x,z,r+1.45))||colliders.some(o=>hit(o,x,z,1.35)))return false
  for(const [a,b,dx,dz,len,w,apron] of segments){
   const u=(x-a)*dx+(z-b)*dz,v=abs((z-b)*dx-(x-a)*dz)
   if(v>w+r+.6)continue
   const end=max(0,-u,u-len)
   if(apron?end<r+.6:hypot(v,end)<w+r+.6)return false
  }
  for(const [a,b,radius] of canopyCenters){
   const gap=radius+r+1.2
   if(abs(x-a)<gap&&(x-a)**2+(z-b)**2<gap*gap)return false
  }
  const y=ground(x,z)
  return [[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>abs(ground(x+a,z+b)-y)<.65)
 }
 for(const [cx,cz,rx,rz,height,count] of groves){
  let planted=0
  for(let i=0;i<count*12&&planted<count;i++){
   const a=rand()*tau,d=sqrt(rand()),x=cx+cos(a)*rx*d,z=cz+sin(a)*rz*d,h=height*rand(.78,1.18)
   if(!clear(x,z,h))continue
   const before=treeSpots.length+omitted
   tree(x,z,h,pick([0,0,1,1,2,3]))
   if(treeSpots.length+omitted>before)planted++
  }
 }
 // Replant displaced trunks locally once all unchanged trees have been placed.
 const original=movedTrees.slice()
 for(const [x,z,height,kind] of original){
  search:for(let radius=4;radius<=48;radius+=1.5)for(let j=0;j<32;j++){
   const a=j*2.39996323,u=x+radius*cos(a),v=z+radius*sin(a),h=min(height,radius>16?4.8:7)
   if((u>166&&u<234&&v>-44&&v<45)||revisedClearance(u,v)||!clear(u,v,h)||onRoad(u,v,2.4))continue
   const n=treeSpots.length
   tree(u,v,h,kind)
   if(treeSpots.length>n)break search
  }
 }

}

