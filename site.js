import {gradeSurface} from './grading.js'
import {addTerrain} from './tiles.js'
import {section} from './engine.js'
import * as T from 'three'
import {scene,camera,renderer,uni,mats,textures,V,col,clamp,smooth,lerp,rand,pick,sin,cos,sqrt,PI,abs,min,max,hypot,atan2,round,floor,tau,quad,box,pole,local,world,solid,hit,line,rect,wallSign,canvasTex,colliders,buildings,treeSpots,roads} from './engine.js'

import {elevation} from './surface.js'
export const school='贵州电子信息职业技术学院'
// The west staircase starts beyond the pavement of the north-south road.
// Both flights share their tread heights with the walking surface.
const stairRuns=[[-58,-48,4.51,7.21],[-46,-36,7.21,9.91]]
const treadCount=17
function stairLevel(x,stepped){
 for(const [a,b,low,high] of stairRuns){
  if(x<a)return low
  if(x<b){
   const t=(x-a)/(b-a)
   return lerp(low,high,stepped?(Math.floor(t*treadCount)+1)/treadCount:t)
  }
 }
 return stairRuns[1][3]
}
export function dormStep(x,z){
 if(x< -59.5||x> -35||abs(z+99)>1.8)return null
 return stairLevel(x,true)+.022
}
function dormStair(){
 const stone=0xcac7ba,metal=0x395761
 function slab(a,b,h,edge=false){
  box((a+b)/2,h-.76,-99,b-a,.76,3.6,stone,'wall')
  if(edge)box(a+.049,h+.002,-99,.074,.006,3.51,0x878880)
 }
 slab(-59.55,-58,4.51);slab(-48,-46,7.21);slab(-36,-35,9.91)
 for(const [a,b,low,high] of stairRuns){
  const step=(b-a)/treadCount
  for(let i=0;i<treadCount;i++){
   const left=a+i*step
   slab(left,left+step,stairLevel(left+step*.5,true),true)
  }
 }
 // Closed rectangular rails have a visible side face even at eye level.
 for(const side of [-1,1]){
  const z=-99+side*1.64
  for(const [a,b] of [[-58.6,-58],[-58,-48],[-48,-46],[-46,-36],[-36,-35.4]]){
   const n=Math.ceil((b-a)/1.55)
   for(let j=0;j<n;j++){
    let x=lerp(a,b,j/n),h=stairLevel(x,false)
    pole(x,h-.06,z,.042,1.17,metal)
   }
   for(const h of [.59,1.1]){
    let u=stairLevel(a,false)+h,v=stairLevel(b,false)+h
    for(const t of [-1,1]){
     const p=(x,y)=>[x,y,z+t*.041]
     const face=[p(a,u-.04),p(b,v-.04),p(b,v+.04),p(a,u+.04)]
     quad(...(t<0?face.reverse():face),metal)
    }
    line([a,u+.04,z],[b,v+.04,z],.082,metal)
    line([b,v-.04,z],[a,u-.04,z],.082,metal)
   }
  }
  pole(-35.4,9.86,z,.042,1.16,metal)
  solid(-47,4.4,z,23.2,6.7,.09,false)
 }
}
function rawGround(x,z){
 let y=elevation(x,z)
 if(x>-260&&x<535&&z<60&&z> -340)y=levelPads(x,z,y)
 // Keep the new lane level across its width, with a continuous descending grade.
 if(x>-133&&x<-118&&z>-218&&z<-132){
  const t=clamp((z+215)/78.3),cx=-126-.9*smooth(0,.41,t)
  const mix=(1-smooth(2.85,4.7,abs(x-cx)))*smooth(-218,-215,z)*(1-smooth(-136.7,-132,z))
  const h=12.16-1.42*smooth(0,.42,t)-2.08*smooth(.28,1,t)
  y=lerp(y,h,mix)
 }
 if(x> -63&&x< -32&&abs(z+99)<4.5){
  const f=smooth(-63,-59.5,x)*(1-smooth(-35,-32,x))*(1-smooth(2,4.5,abs(z+99)))
  y=lerp(y,stairLevel(x,false)-.17,f)
 }
 if(x< -46||x>40||z< -185||z> -121)return y
 const f=smooth(-46,-40,x)*smooth(-40,-34,-x)*smooth(-185,-175,z)*smooth(121,125,-z)
 return lerp(y,16.96+.0022*x+.0007*(z+154),f)
}
export const spans=[[-157.4,-213,14.88],[-160.25,-243,24.86],[-162.4,-265.6,24.86],[-142.5,-267.1,18.99]]
export const gateX=493.7,gateZ=-210,gateAngle=atan2(-.803,-.596)
export const approach=(u,v)=>[gateX-.596*u+.803*v,gateZ-.803*u-.596*v]
// Registered to the annotated 3440 x 2000 orthographic plan.
// Model metres x = pixelX / 4 - 270, z = pixelY / 4 - 350.
// Keep the gate centred and join the two pen strokes east of the upper pond.
export const pondJunction=[224,-9],driveBend=[341,-102.5],fieldFork=[106,-67]
const westEntry=[354,-113.46875],eastEntry=[405,gateZ+(405-gateX)*(westEntry[1]-gateZ)/(westEntry[0]-gateX)]
// Keep the entrance on axis through both junctions, with the turn at the pond.
export const drive=[
 approach(0,0),eastEntry,westEntry,driveBend,[260,-30.5],
 [229,-11.8],pondJunction,[220,-14],[195,-43.5],[155,-67.5],
 [148,-69.1],fieldFork,[88,-67]
]
export const fieldRoad=[[-224,-60],[-198,-60],[-173,-60],[-162,-63.5],[-151,-67],[-108,-67],[-60,-67],[29,-67],[88,-67]]
export const pondLink=[[156,-1],[207,-1],pondJunction]
const westCourt=[335.6,-132.2],eastCourt=[393,-164.5]
const messFork=[-32,-213.9],messJoin=[41,-194.4]
const southCorner=[-157,55],trackGate=[-94,60],eastGate=[96,56]
export const revisedRoads=[
 ['Family_west',[[304,-186],[317,-169],westCourt,westEntry],4.2],
 ['Family_east',[[385,-192],eastCourt,eastEntry],4.2],
 ['Family_front',[westCourt,[387,-167],eastCourt],3.6],
 ['Dining_north',[[-53,-215],[-45,-214.2],messFork,[-23,-212.7],[-14,-209.9],[-5,-206.4],[4,-202.9],[13.5,-199.6],[23,-197.3],[32,-195.6],messJoin],4.6],
 ['West_lane',[[-219.2,-139.6],[-219.2,-82],[-219.1,-60]],4],
 ['Annex_lane',[[-126,-215],[-125.8,-199],[-126.3,-189],[-127.35,-181],[-127.25,-175],[-126.4,-163],[-127.15,-146],[-126.8,-136.7]],3.8],
 ['Sports_south',[southCorner,[-139,60],trackGate,[54,60],eastGate],4.6]
]
export const beijing=[[-288,154],[-208,129],[-146,114],[20,91],[100,78],[140,68],[180,55],[220,39],[270,15],[360,-42],[438,-98],[482,-132],[507,-169],[538,-220],[550,-248],[582,-316]]
export const hualian=[[-297,-246],[-271,-249],[-250,-243],[-225,-242],[-199,-245],[-175,-250],[-150,-254],[-122,-256],[-97,-253],[-77,-246],[-62,-240],[-54,-236],[-35,-231],[0,-220],[30,-211],[58,-215],[88,-232],[116,-244],[137,-245],[188,-238],[230,-232],[280,-225],[317,-218],[363,-212],[392,-211],[429,-220],[498,-239],[548,-248]]
export function shadow(x,y,z,w,d,opacity=1){
 if(!mats.ao){
  const map=canvasTex(128,128,g=>{let grad=g.createRadialGradient(64,64,0,64,64,64);for(let [p,c] of [[0,.56],[.36,.37],[.72,.12],[1,0]])grad.addColorStop(p,'rgba(25,33,43,'+c+')');g.fillStyle=grad;g.fillRect(0,0,128,128)})
  mats.ao=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 }
 rect(x,y+.036,z,w,d,0xffffff,'ao',1,1)
}
// One campus-side lane narrows beside the lower pond. Keep the street axis,
// opposite kerb and the marked campus walk in their original positions.
function innerWidth(x){
 return 1-.61*smooth(127,190,x)*(1-smooth(224,265,x))
}
export function path(points,w=6,k='road',c=0x939ca4,y=.069){
 roads.push({points,w,k})
 const city=points===beijing
 // Project both the joint fans and straight strips in site coordinates.
 // This keeps the aggregate pattern continuous through turns and junctions.
 const surface=(a,b,d,e)=>quad(a,b,d,e,c,k,[a[0]/4,-a[2]/4,b[0]/4,-b[2]/4,d[0]/4,-d[2]/4,e[0]/4,-e[2]/4])
 const point=(x,z,dx,dz)=>{
  const f=city&&dz<0?innerWidth(x):1
  x+=dx*f;z+=dz*f
  return [x,ground(x,z)+y,z]
 }
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i],l=hypot(u-x,v-z)
  const step=w<=3?.64:1.04,n=Math.ceil(l/step),lanes=Math.ceil(w/step)
  const nx=(z-v)/l*w*.5,nz=(u-x)/l*w*.5
  const pt=(t,s)=>point(lerp(x,u,t),lerp(z,v,t),nx*s,nz*s)
  for(let j=0;j<n;j++)for(let q=0;q<lanes;q++){
   const a=1-2*q/lanes,b=1-2*(q+1)/lanes
   surface(pt(j/n,a),pt((j+1)/n,a),pt((j+1)/n,b),pt(j/n,b))
  }
  if(i<points.length-1){
   const rings=Math.max(2,Math.ceil(w*.5/step))
   const at=(j,q)=>point(u,v,cos(j*tau/20)*w*q/(2*rings),sin(j*tau/20)*w*q/(2*rings))
   for(let j=0;j<20;j++)for(let q=1;q<=rings;q++)surface(at(j+1,q),at(j,q),at(j,q-1),at(j+1,q-1))
  }
 }
}
function terrain(){
 // Shared vertices keep the one-metre grade mesh compact.
 const gx=new T.BufferGeometry(),nx=916,nz=583,N=nx*nz
 const pos=new Float32Array(3*N),uv=new Float32Array(2*N),rgb=new Float32Array(3*N),idx=new Uint32Array((nx-1)*(nz-1)*6)
 const c=col(0x96b860)
 for(let j=0,k=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=i-290,z=j-382,r=j*nx+i,f=.96+.055*sin(x*.16)*cos(z*.19)+sin(x*53.73+z*391.51)*.018
  pos[r*3]=x;pos[r*3+1]=ground(x,z);pos[r*3+2]=z
  uv[r*2]=x/5;uv[r*2+1]=-z/5
  rgb[3*r]=c.r*f;rgb[3*r+1]=c.g*f;rgb[3*r+2]=c.b*f
  if(i&&j){idx[k++]=r-nx-1;idx[k++]=r-1;idx[k++]=r;idx[k++]=r;idx[k++]=r-nx;idx[k++]=r-nx-1}
 }
 gx.setIndex(new T.BufferAttribute(idx,1))
 for(const [n,b,u] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])gx.setAttribute(n,new T.BufferAttribute(b,u))
 gx.computeVertexNormals()
 addTerrain(scene,gx,mats.grass,nx,nz)
 // The contact shadow depends on distance above local ground, including hillside paths.
 const heights=new Uint8Array(N)
 for(let k=0;k<N;k++)heights[k]=round(clamp((pos[k*3+1]+32)/96)*255)
 const datum=textures.grade=new T.DataTexture(heights,nx,nz,T.RedFormat)
 datum.minFilter=datum.magFilter=T.LinearFilter;datum.needsUpdate=true
 rect(0,-25,0,3300,3250,0x779769,'grass',140,140)
 section('Surroundings')
 // The coarse outer terrain carries the same elevation as the detailed site at its boundary.
 for(let x=-590;x<925;x+=10)for(let z=-620;z<500;z+=10){
  if(x>=-290&&x<620&&z>=-380&&z<200)continue
  let p=(a,b)=>[x+a,ground(x+a,z+b)-.21,z+b]
  quad(p(0,10),p(10,10),p(10,0),p(0,0),0x91ae67,'grass',2,2)
 }

 // Layered folded mountain ridges around the Kaili basin.
 for(let j=0;j<4;j++){
  const N=432
  let ring=[]
  for(let i=0;i<=N;i++){
   const t=tau*i/N,d=1180+184*j+44*cos(t*5+j)+37*sin(8*t)
   const h=37+j*25+17*cos(t*6+j*1.8)+8*sin(t*19+j*4)+4*cos(t*36)+2*sin(t*84)+rand(-2.5,2.5)
   const p=(s,k)=>[cos(t)*d*s,h*k-5,sin(t)*d*s]
   ring.push([p(.68,-.3),p(.78,.4),p(.88,.74),p(1,1)])
  }
  for(let i=0;i<N;i++)for(let m=0;m<3;m++){
   const color=col([0x386d68,0x4d7472,0x71959b,0x7da2ad][j]).multiplyScalar(.83+rand(-.046,.046)+sin(i*.19)*.13)
   quad(ring[i][m],ring[i+1][m],ring[i+1][m+1],ring[i][m+1],color,'ridge',1,1,.68)
  }
 }
 // Street-facing volumes beyond the campus boundary, kept out of the GLB.
 for(const [road,side,offset,start] of [[beijing,1,32,2],[hualian,-1,25,2]]){
  for(let i=start;i<road.length;i++){
   if(side<0&&i<14)continue
   let [x,z]=road[i-1],[u,v]=road[i],l=hypot(u-x,v-z),a=atan2(v-z,u-x)
   for(let d=13;d<l-7;d+=34){
    let setback=offset+rand(-3,8),m=x+cos(a)*d-sin(a)*side*setback,n=z+sin(a)*d+cos(a)*side*setback
    const h=(i<6&&side>0?9:4)+floor(rand(0,6))
    local(m,ground(m,n),n,a+(side>0?PI:0),()=>{
     const w=rand(18,26),t=pick([0xc6c2b5,0xbfaa98,0xc5cbc6,0xaebcc5])
     box(0,-4,0,w,h*3+4,14,t,'city')
     box(0,h*3,0,w+.49,.47,14.5,pick([0x8599a6,0xb4b0a8,0x8f8784,0x758996]),'city')
     box(w*.28,h*3,0,5.2,2.3,4.3,t,'city')
     for(let j=0;j<h;j++)for(let side of [-1,1]){
      box(0,1+j*3,side*7,w-.85,1.43,.09,0x69829a,'city')
      for(let k=-3;k<=3;k++)box(k*w/7,1+j*3,side*7.1,.88,1.45,.13,t,'city')
     }
    })
   }
  }
 }
 // Stylised city backdrop, with setbacks and rooftop cores
 for(let i=0;i<165;i++){
  let a=rand(-.09,3.65),r=rand(235,352),x=cos(a)*r,z=sin(a)*r
  if(z<185&&x>-278&&x<600)continue
  let h=rand(19,56)+(i%7===1?34:0),w=rand(12,28),d=rand(12,24)
  let c=pick([0xb9b5af,0xc3bdb5,0xc6c8c6,0x8e9fa6,0xd1cfc3])
  local(x,0,z,round(a*1.3)*.54,()=>{
   box(0,-1,0,w,h,d,c,'city')
   box(0,h-1,0,w*.52,3,d*.52,0x91a0a3,'city')
   for(let s of [-1,1]){
    for(let f=2;f<h-3;f+=3.2)quad([-w*.46,f,s*(d*.5+.07)],[w*.46,f,s*(d*.5+.07)],[w*.46,f+1.5,s*(d*.5+.07)],[-w*.46,f+1.5,s*(d*.5+.07)],0x627789,'city')
    for(let q=-w*.43;q<w*.46;q+=4)box(q,0,s*(d*.5+.13),.9,h,.34,c,'city')
    local(s*w*.5,0,0,-s*PI/2,()=>{
     for(let j=0;j<3;j++){
      let x=(j-1)*d*.28
      box(x,0,.15,d*.13,h,.29,0x718491,'city')
      for(let i=2;i<h;i+=3.2)quad([x-d*.07,i,.34],[x+d*.07,i,.34],[x+d*.07,i+1.06,.34],[x-d*.07,i+1.06,.34],c,'city')
     }
    })
   }
  })
 }
}
// Red strokes 04–12 on the December plan. Junctions snap onto the existing paths.
export const inkWalks=[
 [[82.35,-135],[79,-139.9],[75,-142.9],[73.8,-144.9],[73,-145]],
 [[110.4,-161.1],[110.7,-163],[113,-165],[115.7,-165.9],[120,-165.7],[123,-164.6],[124.9,-162.9],[126.3,-158.7]],
 [[203.5,-163],[206.1,-164.4],[207.9,-160.9],[210.4,-163],[212.8,-166.4],[214.6,-166],[218.8,-162.3],[220.7,-159.7],[221.8,-154.1],[223.3,-152.6],[227.3,-149.9]],
 [[215.3,-47.5],[218,-42.6],[220.4,-39.8],[223,-38.5],[228,-36.8],[232,-36.2],[241,-36.1]],
 [[223,-55.4],[221.5,-64.7],[221.6,-68],[223.6,-70.6],[227.8,-72.4],[234,-72.8],[241,-72.8],[245,-72.3],[249,-71],[252,-69.6],[253.6,-67.7]],
 [[241,-36.1],[242.6,-32.3],[244.5,-30],[248.1,-27.5],[250.3,-24.65]],
 [[252.5,-56.1],[250.3,-48.5],[247.4,-42.8],[244.1,-38.9],[241,-36.1]],
 [[254,-71.7],[255.8,-68.5],[264,-61.7],[267.9,-56.8],[269.4,-54.3],[275.6,-48.1],[277.4,-45.97]],
 [[302.7,-68.46],[306.6,-64],[312,-57],[318.1,-49.9],[322.6,-42.9],[325.7,-35.9],[328.4,-32.3]]
]
export function base(){
 terrain()
 section('Roads')
 for(let [a,b,w] of [
  [[-40,-74.63],[17,-74.63],3.61],[[23,-74.6],[103.2,-74.6],3.51],[[-40,-103.53],[52,-103.53],2.66],
  [[-202.66,-40],[-202.66,42],6.04],[[126.58,-46.52],[126.58,40],6.29],
  [[84,-195.65],[126,-194.81],2.47],[[133,-194.55],[184,-193.47],2.55],
  [[114.38,-86.84],[145.57,-111.07],3.23],[[150.4,-117.82],[200.81,-156.5],3.58],
  [[178.74,-84.23],[229.12,-121.68],3.6],[[190.09,-210.8],[209.4,-174.38],3.57]
 ])path([a,b],w,'pave',0xd2d1c8,.097)
 // Road edges and bends were read in local metres on the orthographic survey view.
 for(let [p,w] of [
 [fieldRoad,6],
 [[fieldFork,[121,-75],[139,-80],[157,-90],[163,-102],[178,-114],[205,-134],[221,-145],[226,-148],[233,-158],[240,-166]],4.5],
 [[[157,-90],[168,-78],[176,-79],[208,-103],[234,-119],[226,-132],[221,-145]],5.5],
 [[[234,-119],[242,-125],[304,-186]],4.5],
 [[approach(0,0),approach(0,59)],6],
 [[[168,-78],[156,-68],[156,39],[154,45],[139,52.8],[118,55],eastGate],4.8],
 [pondLink,5.4],
 [[eastGate,[96,-67]],4],
 [[[96,-59],[107,-59],[111,-59],[123,-59]],4],
 [[[122,39],[122,-37],[122,-55],[110,-56],[110,-59],[110,37],[122,39]],4],
 [[trackGate,[-94,-67]],3.4],
 [[[-62,-67],[-62,-128],[-63,-136],[-70,-148],[-70,-211],[-58,-215],[-39,-215],[-35,-231]],5],
 [[[-35,-99],[24,-99],[103,-99],[108,-93]],3],
 [[[-47,-157],[-46,-174],[-27,-190],[-31,-199],messFork],3.6],
 [[[-53,-215],[-58,-215],[-70,-211]],4],
 [[messJoin,[189,-191],[193,-187],[201,-171],[205,-158],[178,-137],[153,-113],[133,-94],[119,-86],fieldFork],5],
 [[[189,-191],[189,-208],[188,-221],[188,-238]],4],
 [[[-153,-209],[-126,-215],[-121,-222],[-78,-222],[-70,-211]],4.2],
 [[[-156,-137],[-126.8,-136.7],[-63,-136]],3.4],
 [[[-206,-60],[-200,-46],[-200,52],[-177,58],southCorner,[-149,49],[-149,-46],[-152,-59],[-162,-64]],4],
 [[[-62,-240],[-71,-255],[-85,-275],[-108,-302],[-134,-327],[-147,-347]],5.8],
 
 [[[-62,-240],[-53,-245],[-41,-259],[-26,-276],[-7,-297]],4],
 
 [[[304,-186],[319,-185],[338,-184],[357,-183],[385,-192]],3.6],

 [beijing,17],[hualian,7]
 ]){
  path(p,w+2,'pave',0xdeddd5,.126);path(p,w,'road',0x96999a,.17)
 }
 for(const [name,p,w] of revisedRoads){
  section(name)
  path(p,w+1.5,'pave',0xdeddd5,.127)
  path(p,w,'road',0x94989a,.181)
 }
 section('Main_drive')
 path(drive,8,'pave',0xdeddd5,.13)
 path(drive,6,'road',0x92979a,.202)
 let dist=0
 for(let i=1;i<drive.length;i++){
  const [x,z]=drive[i-1],[u,v]=drive[i],l=hypot(u-x,v-z)
  const p=t=>{let a=lerp(x,u,t/l),b=lerp(z,v,t/l);return [a,ground(a,b)+.249,b]}
  for(let start=-dist%6;start<l;start+=6){
   const end=min(start+3,l)
   for(let a=max(start,0);a<end;a+=.48)line(p(a),p(min(a+.48,end)),.125,0xf6c451)
  }
  dist+=l
 }
 section('Roads')
 for(let x=-137;x<53;x+=5)if(abs(x+94)>4){
  let p=t=>[t,ground(t,60)+.235,60]
  line(p(x),p(x+2.5),.13,0xffcf6b)
 }
 for(let z=-54;z<37;z+=2){
  let p=v=>[156,ground(156,v)+.236,v]
  if(abs(z+1)>4)line(p(z),p(z+2),.094,0xf1ede4)
 }
 for(let x of [104,158])path([[x,-199],[x,-194]],5,'pave',0xe1dfd5,.205)
 for(let x=-150;x<88;x+=6)line([x,ground(x,-67)+.21,-67],[x+3,ground(x+3,-67)+.21,-67],.11,0xffde93)
 for(let [points,wide] of [[beijing,true],[hualian,false]]){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],l=hypot(u-x,v-z),c=(u-x)/l,s=(v-z)/l
   const p=(t,k)=>{if(wide&&k<0)k*=innerWidth(x+c*t);let a=x+c*t-s*k,b=z+s*t+c*k;return [a,ground(a,b)+.236,b]}
   for(let t=0;t<l;t+=3){
    for(let d of wide?[-8,-.14,.14,8]:[0])line(p(t,d),p(min(t+3,l),d),.114,abs(d)>1?0xf3f2df:0xffdb83)
    if(wide&&t%6===0)for(let d of [-4.1,4.1])if(d>0||innerWidth(x+c*t)>.84)line(p(t,d),p(min(t+3,l),d),.13,0xf3f4e5)
   }
  }
 }
 for(let v=0;v<54;v+=2){
  let p=d=>{const [a,b]=approach(0,d);return [a,ground(a,b)+.231,b]}
  line(p(v),p(v+2),.095,0xffe1a1)
 }
 for(let [x,z,a,w] of [[137,75,-.249,16],[486,-132,-.9,16],[514,-235,-.26,6],[356,-34,-.596,16]]){
  for(let j=-w/2+.5;j<w/2;j+=.9){
   const p=k=>{let u=x+k*cos(a)-j*sin(a),v=z+k*sin(a)+j*cos(a);return [u,ground(u,v)+.246,v]}
   line(p(-2.2),p(2.2),.51,0xfffbee)
  }
 }
 for(let i=0;i<8;i++){
  let x=-66+i*1.18
  for(let j=0;j<6;j++){
   let a=-69.9+j*.965
   line([x,ground(x,a)+.224,a],[x,ground(x,a+.97)+.224,a+.97],.54,0xf5f0e3)
  }
 }
 for(const p of [
 ...inkWalks,
 [[-158,-215],[-167,-212],[-175,-207],[-179,-205]],
 [[-76,-262],[-88,-263],[-103,-261],[-122,-262],[-142.5,-267.1],[-150,-265],[-162,-265.6],[-181,-266],[-193,-273],[-197,-279]],
 [[-153,-209],[-159,-214],[-127,-222],[-114,-222]],
 [[-60,-67],[-60,-53],[-60,-50]],[[25,-67],[25,-53],[25,-50]],[[-118,-67],[-118,-50]],[[0,53],[0,60]],
 
 [[-182,-278],[-170,-289],[-159,-299],[-151,-300],[-138,-289],[-127,-280],[-111,-267],[-106,-261]],
 [[-155,-292],[-166,-302]],[[-135,-288],[-131,-293]],
 [[38,-157],[44,-168],[50,-175],[62,-181],[87,-187],[115,-186],[124,-172],[127,-155],[122,-132],[112,-120],[94,-110],[83,-109],[67,-118],[51,-128],[42,-139],[38,-157]],
 [[41,-194.4],[45,-193],[51,-176],[61,-180],[74,-179],[86,-178],[88,-174],[82,-170],[79,-162]],
 [[97,-146],[104,-149],[110.4,-161.1],[113,-166]],[[55,-128],[76,-122],[86,-123],[87,-128],[81,-137]],
 [[122,-133],[149,-151],[188,-179],[193,-187]],
 [[105,-99],[112,-103],[123,-109],[128,-120]],
 [[176,-79],[169,-67],[178,-55],[199,-44],[213,-44],[219,-53],[213,-60],[204,-58],[211,-52],[225,-55],[241,-49],[252,-51],[254,-72],[250,-80],[244,-86]],
 [[188,-42],[205,-67],[223,-84],[244,-86]]
 ])path(p,2.3,'pave',0xf6edda,.151)
 for(let [x,z,w,d] of [[86,-154,26,18],[42,-150,13,29],[112,-7,29,94],[-110,-75,86,7],[-158,-210,38,8],[-166,-266,34,7],[-104,-147,44,10],[-99,-186,29,48],[395,-197,33,21],[-163,0,25,34],[-179,-82,34,34]]){
  path([[x,z-d/2],[x,z+d/2]],w,'pave',0xdad6ca,.086)
 }
 // Reserve the stair corridor for the vegetation pass without paving over the treads.
 roads.push({points:[[-62,-99],[-35,-99]],w:3.6,k:'road'})
 dormStair()
 // Keep ground-level traffic clear of the overhead bridge stairs.
 path([[-137.5, -265.86], [-141, -270.9], [-160, -269.8], [-167, -265.71]],2.24,'pave',0xede5d2,.166)
 for(let [x0,x1,count] of [[92,107.65,31]]){
  for(let j=0;j<count;j++){
   const step=(x1-x0)/count,x=x0+(j+.5)*step,z=-99+max(0,x-103)*1.2
   let y=ground(x,z)
   local(x,y,z,x>103?.876:0,()=>{
    box(0,-.45,0,step*(x>103?1.59:1.016),.67,3.27,0xcccac3,'wall')
    if(j%3===0)for(let k of [-1,1])pole(0,.18,k*1.48,.039,1.03,0x495e62)
   })
   const u=x+step,v=-99+max(0,u-103)*1.2
   for(let k of [-1,1])line([x,y+1.19,z+k*1.48],[u,ground(u,v)+1.19,v+k*1.48],.081,0x495e62)
  }
 }
 for(let x of [101,106,116])for(let z=-52;z<35;z+=2.67){
  let p=u=>[u,ground(u,z)+.139,z]
  for(let j=-2;j<2;j++)line(p(x+j),p(x+j+1),.087,0xfffbe7)
 }
}

// Feather the edges of the entrance aprons. Long roads retain their surveyed vertices.
const pads=[
 [137.8,-2.6,91.4,18,1.5708,-4.04],[131.83,-56.21,15.87,11.2,1.5708,-4.04],[116.94,45.52,30.35,9.31,0,-4.04],
 [197,-111.2,64.1,18.19,-.639,-4.09],[-215.25,1,82,19.2,-1.5708,5.04],
 [-198,-93,15.5,31,0,4.34],[-182.25,-91,17,13,0,4.41],[-162,-96,7.4,22,0,4.34],
 [207,-198.5,38.5,13,1.08,.28],
 [-12.2,-83.02,60,14.4,0,4.02],[63.2,-83.23,80.3,14.3,0,4.02],
 [126.5,-103.4,38.9,8,-.657,3.94],[171,-143.8,66,12.72,-.654,3.75],
 [-18.8,-110,46.6,10.35,0,9.8],[28.7,-110,47.1,10.35,0,9.8],
 [151.65,-205.63,37.12,19.85,.021,9.01],[178.74,-205.07,11.62,19.85,.021,5.92],[104,-206.7,52,19.85,.021,10.89],
 [-126.03,-295.48,78,10.4,.699,18.72],[-174.25,-298.45,49.4,10.35,-.708,18.72],
 [255,-158,41,11,-.78,-8.1],[282,-188,31,11.8,-.78,-8.1],[269,-131,38,11,-.78,-8.1],[301.1,-158.8,26.6,11.8,-.78,-8.1],[329,-197,53,12,.093,-8.34],
 [357,-162,54,10,-.642,-9.52],[342,-77,63,11,-.633,-5.45],[398,-117,60,10,-.633,-8.9],[442,-150,41,11,-.645,-10.26],[476,-177,31,11,-.645,-11.46],[433,-195,82,10,-.644,-11.08],
 [-98,-157,34.55,10.5,0,7.7],[-99,-212.9,35.3,9.13,0,7.7],[-113,-187,49,9,1.5708,7.7],[-80.6,-186,52,11.4,1.5708,7.7],
 [-182,-121.46,40.9,12.7,0,6.49],[-204,-136,27,12,1.5708,6.72],[-193,-164,22.4,13.61,0,13.97],[-135.65,-169.25,54,10.75,1.5708,11.27],
 [-190,-187,20,11.57,1.5708,15.22],[-218,-157,24,14,0,8.07],[-239,-121,54,18,1.5708,5.34],[-111,-234.82,72,10.5,.031,15.28],
 [-5.6,-196.6,33.5,8.3,.435,15.87],[144,-174,24,14,-.38,11.86],[56,-203.5,29.7,8.25,.015,11.92]
].map(([x,z,w,d,a,y])=>[x,z,w/2,d/2,cos(a),sin(a),y-.07,hypot(w,d)*.5+6])
function levelPads(x,z,y){
 for(let i=0;i<pads.length;i++){
  const p=pads[i],u=x-p[0],v=z-p[1]
  if(abs(u)>p[7]||abs(v)>p[7])continue
  const m=max(abs(u*p[4]+v*p[5])-p[2],abs(v*p[4]-u*p[5])-p[3])
  if(m<4.36)y=lerp(y,p[6],1-smooth(.52,4.36,m))
 }
 return y
}

export const ground=gradeSurface(rawGround)
