import {ShapeUtils,Vector2} from 'three'
import {section,local,solid,quad,box,pole,wallSign,line,lerp,hypot,atan2,sin,cos,tau,PI,clamp} from './engine.js'
import {ground,path} from './site.js'

// Roof stations in the levelled campus frame. The main roof undulates across x.
const heights=[[-43,26.28],[-40,26.02],[-38,25.85],[-34,25.68],[-32,25.65],[-28,25.74],[-25,25.92],[-22,26.24],[-18,26.78],[-15,27.08],[-12,27.29],[-8,27.39],[-6,27.34],[-3,27.16],[0,26.91],[3,26.54],[5.75,26.13]]
function sample(list,x){
 const i=list.findIndex(p=>p[0]>=x)
 if(i<0)return list.at(-1)[1]
 if(!i)return list[0][1]
 const [a,b]=list[i-1],[c,d]=list[i]
 return lerp(b,d,(x-a)/(c-a))
}
const H=x=>sample(heights,x)
const north=[[-42.75,-153.4],[-42.28,-155.65],[-41,-158],[-39,-160.55],[-36.5,-163.08],[-33,-165.95],[-29,-168.13],[-25,-169.95],[-21,-171.38],[-17,-172.48],[-13,-173.48],[-9,-174.14],[-5,-174.63],[-1,-174.99],[2.5,-175.06],[5.75,-175.12]]
const south=[[-42.75,-153.4],[-42.73,-150.1],[-42.35,-147.85],[-41.42,-145.41],[-40.1,-143.47],[-38.9,-141.93],[-27.15,-141.93],[-27.15,-140.22],[-13.74,-140.22],[-13.74,-142.08],[5.75,-142.08]]
const bow=[[-38.9,-141.93],[-37,-140.15],[-34,-137.87],[-31,-135.94],[-28,-134.35],[-24.5,-132.81],[-21,-131.55],[-17,-130.31],[-13,-129.42],[-9,-128.63],[-5,-128.02],[-1,-127.65],[3,-127.41],[7,-127.43],[11,-127.68],[15,-128.03],[19,-128.53],[23,-129.15],[27,-130.15],[30,-131.03],[33,-132.08]]
const podium=[...bow,[33,-148.45],[5.22,-148.45],[5.22,-146],[-38.9,-146]]
export const diningPlans=[[...north.slice().reverse(),...south.slice(1)],podium]
const white=0xf8fbfc,blue=0x4e9aba,rim=0x8bafb9,ash=0x758087,steel=0xd5dedd,slate=0x3e515c,base=16.46,D=21.46
function panel(a,b,fn){
 const [x,z]=a,[u,v]=b
 local((u+x)/2,0,(z+v)/2,atan2(v-z,u-x),()=>fn(hypot(u-x,v-z)))
}
function eachEdge(poly,fn){
 for(let i=1;i<poly.length;i++)fn(poly[i-1],poly[i],i)
}
function strip(a,b,y,Y,depth,h,c,offset=0,k='flat'){
 panel(a,b,l=>{
  const pt=(s,v,t)=>[s*(l+.008)/2,(s<0?y:Y)+v,offset+t*depth/2]
  const A=pt(-1,0,1),B=pt(1,0,1),C=pt(1,h,1),E=pt(-1,h,1)
  quad(A,B,C,E,c,k,l/5,h/5,.89)
  quad(E,C,pt(1,h,-1),pt(-1,h,-1),c,k,l/5,depth/5)
  quad(pt(-1,0,-1),pt(1,0,-1),B,A,c,k)
  quad(pt(1,0,-1),pt(-1,0,-1),pt(-1,h,-1),pt(1,h,-1),c,k)
  for(let s of [-1,1])quad(pt(s,0,-1),pt(s,0,1),pt(s,h,1),pt(s,h,-1),c)
 })
}
function wall(a,b,high,low=base,lower=false){
 const y=high(a[0]),Y=high(b[0])
 quad([a[0],low,a[1]],[b[0],low,b[1]],[b[0],Y,b[1]],[a[0],y,a[1]],white,'wall',hypot(b[0]-a[0],b[1]-a[1])/5,(y-low)/5,.76)
 if(low===base)strip(a,b,16.64,16.64,.12,.97,0x969890)
 if(!lower&&low===base)strip(a,b,21.16,21.16,.16,.145,rim)
 strip(a,b,y-.53,Y-.53,.5,.49,blue,.10)
 strip(a,b,y-.065,Y-.065,.55,.12,steel,.1)
 strip(a,b,y+.03,Y+.03,.12,.145,0x65818b,.23)
}
function pane(x,y,w,h,n=3,door=false,off=0){
 const c=door?slate:0x74858b
 box(x,y,.044+off,w+.14,h+.13,.104,c)
 box(x,y+.056,.11+off,w,h-.024,.045,door?0x3a6370:0x75929c,'glass')
 for(let i=0;i<=n;i++)box(x+w*(i/n-.5),y+.035,.151+off,i&&i<n?.048:.066,h,.054,steel)
 for(let v of (door?[.04,.74,1]:[.04,.64,1]))box(x,y+h*v,.154+off,w+.072,.058,.055,steel)
 if(!door)box(x,y-.048,.118+off,w+.28,.097,.31,0xd1d4ce)
 else for(let i=1;i<n;i+=2)for(let s of [-1,1])box(x+w*(i/n-.5)+s*.09,y+.81,.215+off,.033,.65,.08,0xeee7ce)
}
function bays(poly,count,fn){
 const lens=[0]
 eachEdge(poly,([a,b],[c,d])=>lens.push(lens.at(-1)+hypot(c-a,d-b)))
 const l=lens.at(-1)/count
 for(let i=0;i<count;i++){
  const m=(i+.5)*l,j=lens.findIndex(v=>v>=m),t=(m-lens[j-1])/(lens[j]-lens[j-1])
  const [x,z]=poly[j-1],[u,v]=poly[j]
  local(lerp(x,u,t),0,lerp(z,v,t),atan2(v-z,u-x),()=>fn(i,l,lerp(x,u,t)))
 }
}
function surf(a,b,c,d,col=0xd9d4c6,k='grit'){
 quad(a,b,c,d,col,k,[a,b,c,d].flatMap(p=>[p[0]/5,-p[2]/5]))
}
function mainRoof(){
 const xs=[...new Set([...north,...south,...heights].map(p=>p[0]).filter(x=>x>=-42.75))].sort((a,b)=>a-b)
 for(let i=1;i<xs.length;i++){
  const x=xs[i-1],u=xs[i],mid=(x+u)/2
  let front=t=>mid< -38.9?sample(south,t):mid< -27.15?-141.93:mid< -13.74?-140.22:-142.08
  const p=(a,z)=>[a,H(a),z]
  const A=p(x,front(x)),B=p(u,front(u)),C=p(u,sample(north,u)),E=p(x,sample(north,x))
  if(i===1)surf(A,B,C,C)
  else surf(A,B,C,E,mid<-14&&mid>-32?0xd5d5cf:0xded6c5)
 }
 for(let x=-41.25;x<5.6;x+=2.4){
  const f=x< -38.9?sample(south,x):x< -27.15?-141.93:x< -13.74?-140.22:-142.08
  line([x,H(x)+.018,f-.1],[x,H(x)+.018,sample(north,x)+.1],.037,0xbdb9ae)
 }
 // Continuous raised roof light with paired inclined panes and end flashing.
 for(let i=0;i<38;i++){
  const x=-42.04+47.2*i/38,u=-42.04+47.2*(i+1)/38
  for(let s of [-1,1]){
   const p=(t,z,h)=>[t,H(t)+h,-153.41+z*s]
   quad(p(x,1.14,0),p(u,1.14,0),p(u,1.14,.49),p(x,1.14,.49),0x78919a)
   quad(p(x,1.14,.49),p(u,1.14,.49),p(u,0,.91),p(x,0,.91),0xa9cfe1)
   for(let t of (i===37?[x,u]:[x]))line(p(t,1.17,.512),p(t,0,.94),.074,white)
   for(let [z,h] of [[1.14,.51],[0,.93]])line(p(x,z,h),p(u,z,h),.094,white)
   if(!i||i===37){const t=i?u:x;quad(p(t,0,0),p(t,1.14,0),p(t,1.14,.49),p(t,0,.91),steel)}
  }
 }
 for(let x of [-34.2,-30.55,-7,-3.1]){
  const h=H(x)
  box(x,h-.16,-142.69,1.55,1.04,1.05,white,'wall')
  for(let j=0;j<4;j++)box(x,h+.53+j*.096,-142.69,1.61,.052,1.12,ash)
  box(x,h+.927,-142.69,1.72,.106,1.23,steel)
 }
 for(let [x,z] of [[-39,-158],[-37,-160],[-36,-161.2],[-31,-163.5],[-29,-156],[-19,-156],[-14,-156],[-4,-156],[3,-156]]){
  const y=H(x)
  box(x,y-.05,z,.78,.18,.78,ash)
  pole(x,y+.12,z,.175,.56,slate)
  pole(x,y+.65,z,.31,.12,steel,.16)
 }
}
function hall(){
 section('第一二食堂 · 主楼')
 const back=north.slice().reverse()
 eachEdge(back,(a,b)=>wall(a,b,H))
 eachEdge(south,(a,b,i)=>wall(a,b,H,i>5?D-.16:base))
 wall([5.75,-142.08],[5.75,-175.12],H)
 bays(back,16,(i,l,x)=>{
  if(x>-22.6&&x< -15)return
  pane(0,18.11,2.28,2.03)
  pane(0,22.04,2.21,2.41)
 })
 bays(south.slice(0,6),3,()=>{pane(0,18.1,1.96,2.18);pane(0,22.16,1.96,2.24)})
 for(let [x,z,w,h] of [[-36.2,-141.93,2.48,1.32],[-31.2,-141.93,2.44,1.33],[-25,-140.22,2.36,2],[-21.9,-140.22,1.18,2],[-19.1,-140.22,1.73,2.16],[-15.4,-140.22,1.22,2.13],[-11,-142.08,2.49,2],[-6.7,-142.08,2.07,1.19],[0,-142.08,2.23,1.07],[3.92,-142.08,2.21,1.07]]){
  local(x,0,z,0,()=>pane(0,x===-19.1?D:23.05,w,h,2,x===-19.1))
 }
 local(5.75,0,-154.45,-PI/2,()=>{
  pane(9.95,18.08,1.99,2.11)
  pane(12.48,18.08,2.02,2.11)
  for(let t of [-10.45,-6.56,-2.7,1.64,5.87,10.22,15.02,18.67]){
   if(t>13)pane(t,18.08,2.42,2.11)
   if(t<9){for(let k of [-1,1])pane(t+k*.99,23.18,1.28,1.98,2)}
   else pane(t,22.22,2.52,2.39,3)
  }
 })
 mainRoof()
}
function shed(x,z,y,w,d,col,drop=.18){
 const p=(s,t,h)=>[x+s*w/2,y-t*drop+h,z+d*t]
 quad(p(-1,1,0),p(1,1,0),p(1,0,0),p(-1,0,0),col,'roof')
 for(let s of [-1,1])quad(p(s,1,0),p(s,0,0),p(s,0,-.12),p(s,1,-.12),ash)
 box(x,y-drop-.13,z+d,w,.14,.09,col)
 for(let j=0;j<=w/.26;j++)line(p(2*j*.26/w-1,0,.022),p(2*j*.26/w-1,1,.022),.032,ash)
}
function lower(){
 section('第一二食堂 · 弧形裙房')
 eachEdge(bow,(a,b)=>wall(a,b,()=>D,base,true))
 wall([33,-132.08],[33,-148.45],()=>D,base,true)
 wall([33,-148.45],[5.75,-148.45],()=>D,base,true)
 const pt=(x,z)=>[x,D,z]
 eachEdge(bow,([x,z],[u,v])=>{
  const northEnd=t=>t<5.75?-144:-148.45
  const env=(p,q)=>surf(pt(p,sample(bow,p)),pt(q,sample(bow,q)),pt(q,northEnd(p)),pt(p,northEnd(p)),0xdcd5cb)
  if(x<5.75&&u>5.75){env(x,5.75);env(5.75,u)}else env(x,u)
 })
 for(let x of [-17.2,-10.2,16.75])line([x,D+.025,sample(bow,x)],[x,D+.025,x<0?-140.2:-148.44],.16,0x566069)
 bays(bow,20,(i,l,x)=>{
  let door=i===12||i===3
  pane(0,door?17.15:18.01,door?2:2.24,door?2.92:2.52,door?2:3,door)
  if(i%4===1){
   box(-l*.45,17.3,.18,.108,3.67,.096,steel)
   for(let y of [17.91,19.28]){
    box(1.55,y,.26,.73,.54,.4,0xd1d4cb)
    for(let j=0;j<5;j++)box(1.55,y+.09+j*.085,.47,.6,.038,.034,ash)
   }
  }
 })
 for(let [x,w,z,d] of [[-33,11.8,-142,1.68],[-10.4,8.2,-142.14,3.87],[.15,10.76,-142.16,1.96]]){
  shed(x,z,22.86,w,d,0x424b50,.43)
  for(let s of [-1,1])pole(x+s*(w/2-.19),D,z+d-.09,.059,.99,slate)
 }
 local(-39.31,0,-142.24,.742,()=>{
  shed(0,0,20.92,5.76,1.76,0x475566,.38)
  for(let s of [-1,1])pole(2.64*s,16.96,1.61,.063,3.58,slate)
 })
 for(let x of [-6.6,-5.84]){
  box(x,D,-140.65,.52,1.98,.53,ash)
  box(x,23.12,-141.3,.52,.46,1.82,steel)
 }
 for(let [x,z,w,d,h] of [[7.15,-148.61,2.47,3.43,2.6],[7.5,-145.13,3.18,1.87,1.85]]){
  box(x,D,z,w,h,d,0xcececa,'wall')
  box(x,D+h,z,w+.24,.14,d+.21,0x337bb1,'roof')
  for(let s of [-1,1])box(x+s*w/2,D,z,.09,h,d+.09,blue)
  for(let i=0;i<w/.22;i++)box(x-w*.5+i*.22,D+h+.138,z,.04,.04,d+.19,0x79afca)
 }
 section('第一二食堂 · 东翼商铺')
 shed(27.05,-148.54,22.46,11.68,7.6,0x596978,.63)
 box(27.05,21.45,-148.45,11.65,1.02,.21,0x799ab0)
 for(let i=0;i<6;i++)box(21.53+i*2.19,D,-141.12,.107,.47,.11,slate)
 local(21.38,0,-148.45,PI,()=>{
  for(let i=-3;i<=3;i++)pane(i*3.21,17.21,3.05,2.78,4,true)
  box(-5.67,20.12,.39,11.72,1.15,.28,0x234b87)
  wallSign('校园生活超市',-5.67,20.135,.55,10.65,1.1,'#fafcff','#204a86')
  for(let [x,w] of [[-9.49,3.47],[6.4,4.27],[9.76,2.23]])shed(x,.03,20.06,w,2.32,0x277975,.58)
  box(0,17.06,.61,23.27,.164,1.31,0xbcb7ac,'pave')
 })
}
export const towerCenter=[-18.68,-172.0]
function tower(){
 section('第一二食堂 · 北侧尖塔')
 local(towerCenter[0],0,towerCenter[1],0,()=>{
  for(let i=0;i<3;i++)pole(0,16.95+i*.17,0,4.35-i*.27,.177,0xc79f90,4.35-i*.27,48)
  pole(0,17.43,0,2.58,3.84,white,2.56,40)
  for(let i=0;i<10;i++){
   let a=(i+.5)*tau/10
   local(3.34*sin(a),0,3.34*cos(a),-a,()=>{
    solid(0,17.43,0,.73,3.83,.73,false)
    box(0,17.43,0,.62,3.83,.62,white)
    box(0,17.43,0,.78,.22,.76,0xbab6ad)
    
   })
  }
  local(0,0,-2.56,PI,()=>pane(0,17.48,1.65,2.83,2,true))
  const rings=[[21.11,3.85],[21.46,3.83],[26.34,2.87],[28.63,2.48],[31.13,2.11],[37.68,1.13],[42.83,.14],[43.23,.028]]
  for(let i=1;i<rings.length;i++){
   const [y,r]=rings[i-1],[t,R]=rings[i]
   if(i!==4)pole(0,y,0,r,t-y,i===1?rim:white,R,40)
   else {
    pole(0,y,0,1.53,t-y,slate,1.45,32)
    for(let j=0;j<8;j++){
     const p=(a,h,s)=>[(h?R:r)*s*sin(a),h?t:y,(h?R:r)*s*cos(a)]
     const a=tau*j/8-.12,b=a+.24
     quad(p(a,0,1),p(b,0,1),p(b,1,1),p(a,1,1),white)
     for(let k of [a,b])quad(p(k,0,1),p(k,1,1),p(k,1,.58),p(k,0,.58),steel)
    }
   }
   if(i<7)pole(0,t-.057,0,R+.065,.125,i===4?blue:rim,R+.052,40)
  }
  for(let j=0;j<7;j++){
   let a=j*tau/7
   const y=j%2?24.85:22.56,r=3.83-.197*(y-21.46)
   const p=(s,h)=>[(r-.197*h+.04)*sin(a)+s*.405*cos(a),y+h,(r-.197*h+.04)*cos(a)-s*.405*sin(a)]
   quad(p(-1,0),p(1,0),p(1,1.45),p(-1,1.45),0x36515a,'glass')
   line(p(-1,.77),p(1,.77),.087,steel)
  }
 })
}
function entry(){
 section('第一二食堂 · 东门')
 local(5.75,0,-155.46,-PI/2,()=>{
  box(0,16.9,1.74,13.91,.71,3.55,0xb3aba2,'pave')
  for(let i=0;i<3;i++)box(0,17.03,3.7+i*.34,13.91,.43-i*.14,.36,0xcbb2a6,'pave')
  for(let x of [-5.1,-1.7,1.7,5.1])pane(x,17.61,3.04,3.63,4,true)
  for(let x of [-6.79,-3.4,0,3.4,6.79]){
   box(x,17.61,3.16,.39,4.7,.39,white)
   box(x,17.61,3.16,.56,.37,.58,0xaaa7a0)
   solid(x,17.6,3.16,.47,4.7,.47,false)
   for(let s of [-1,1])quad([x+s*.18,20.47,3.16],[x+s*.18,22.22,4.17],[x+s*.18,22.22,3.16],[x+s*.18,22.22,3.16],white)
   strip([x,3.11],[x,4.15],20.47,22.19,.36,.21,white)
  }
  box(-1,22.18,2.11,15.97,.48,4.3,white)
  box(-1,22.38,4.22,16.04,.45,.19,blue)
  box(-1,22.66,2.08,15.88,.095,4.11,0xb5b1a6,'grit')
  for(let s of [-1,1]){
   box(s*7.9-1,22.54,2.11,.18,.32,4.31,blue)
   solid(s*6.81,17.4,2.96,.08,1.1,3.1,false)
   box(s*6.81,18.5,2.47,.075,.065,2,ash)
   for(let z of [1.53,2.44,3.43])pole(s*6.81,17.61,z,.036,.93,ash)
   strip([s*6.81,3.44],[s*6.81,4.52],18.5,18.08,.074,.068,ash)
   pole(s*6.81,17.2,4.52,.042,.9,ash)
  }
  for(let i=-7;i<=7;i++)box(i-1,22.77,4.21,.053,.44,.053,ash)
  box(-1,23.19,4.21,15.75,.053,.073,ash)
 })
}
function court(){
 section('食堂周边铺装')
 const slab=(points,w,c=0xc4c2bb,y=.105)=>path(points,w,'pave',c,y)
 slab([[5.56,-160.8],[36,-160.8]],27.85)
 slab([[8,-170],[9.8,-176.18],[-25.5,-185.39],[-28.46,-189.11]],4.78,0xb1b2ac,.123)
 slab([[-18.63,-173.22],[-23,-184.6]],4.68,0xb6afa7,.129)
 slab([[10,-176.34],[14,-190],[17,-198.8]],3.42,0xc9c7bc,.136)
 slab([[35.06,-150.4],[35.06,-127],[26,-126]],5,0xc4bfb7,.11)
 slab([[-42,-127.37],[32.7,-127.37]],4.85,0xbcb7ad,.119)
 slab(bow,5.34,0xbdbaae,.127)
 slab([[-46.66,-159],[-44.49,-154.3],[-43.56,-144],[-40.07,-137.48],[-39.47,-127]],4.95,0xb5aea4,.13)
 for(let i=0;i<=8;i++){
  const x=14.95+i*2.46,z=-171.87+i*.97
  line([x,ground(x,z)+.146,z],[x+1.7,ground(x+1.7,z-4.35)+.146,z-4.35],.108,white)
  if(i<8)line([x,ground(x,z)+.146,z],[x+2.46,ground(x+2.46,z+.97)+.146,z+.97],.108,white)
 }
 for(let [x,z] of [[24.45,-156.87],[31.39,-151.47]]){
  const y=ground(x,z)
  solid(x,y,z,2.41,.3,2.41,false)
  pole(x,y,z,1.78,.26,steel,1.78,36)
  pole(x,y+.26,z,1.59,.036,0x76864b,1.59,36,'grass')
 }
 for(let [x,z,w,d] of [[6.96,-168.65,1.91,11.61],[-6.72,-176.29,16.62,1.62]]){
  solid(x,16.84,z,w,.46,d,false)
  box(x,16.84,z,w,.46,d,steel)
  box(x,17.3,z,w-.24,.083,d-.24,0x73924d,'grass')
 }
}
function underside(){
 section('第一二食堂 · 基底')
 const outline=[...north.slice().reverse(),...south.slice(1,6),...bow.slice(1),[33,-148.45],[5.75,-148.45]]
 const vertices=outline.map(([x,z])=>new Vector2(x,z))
 for(const tri of ShapeUtils.triangulateShape(vertices,[])){
  const [a,b,c]=tri.map(i=>[outline[i][0],base,outline[i][1]])
  quad(a,b,c,c,0x969890)
 }
}
export function dining(){hall();lower();tower();entry();underside();court()}
