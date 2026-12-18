import {box,quad,solid,pole,line,local,world,section,PI,sin,cos,abs,wallSign} from './engine.js'
import {ground} from './site.js'
import {buildingPlate} from './streets.js'
const milk=0xfaf9f2,white=0xf5f5f2,stone=0xd3d3c9,sky=0x73adcc,rust=0xb97559,grey=0x545e65,steel=0xd4dedc,slate=0x42464c,light=0xe0dbca,iron=0x3e5361
const seq=(n,f)=>{for(let i=0;i<n;i++)f(i)}
const row=(w,n,f)=>seq(n,i=>f((i-(n-1)/2)*w/n,i,w/n))
const faces=(z,fn)=>{for(let s of [1,-1])local(0,0,z*s,s===1?0:PI,()=>fn(s))}
function panel(x,y,z,w,h,c,k='flat'){
 quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],c,k,w/5,h/5,.88)
}
function win(x,y,w,h,n=2,z=0,door=false,trim=steel){
 panel(x,y-.04,z+.018,w+.14,h+.12,0x46535a)
 panel(x,y,z+.038,w,h,door?0x315167:0x7795a3,'glass')
 // Shallow jambs and a shaded lintel give the glass a reveal, also at oblique angles.
 const side=w/2
 for(const s of [-1,1]){
  const u=x+s*side
  quad([u,y,z+.038],[u,y,z+.125],[u,y+h,z+.125],[u,y+h,z+.038],0xa9b8b8)
 }
 quad([x-side,y+h,z+.039],[x+side,y+h,z+.039],[x+side,y+h,z+.13],[x-side,y+h,z+.13],0x526167)
 panel(x,y+h-.037,z+.13,w+.08,.075,trim)
 for(let j=0;j<=n;j++)panel(x+w*(j/n-.5),y,z+.069,.058,h,trim)
 panel(x,y+h*.71,z+.076,w,.063,trim)
 if(!door)box(x,y-.081,z+.066,w+.19,.085,.24,stone)
 else{
  panel(x,y+.03,z+.084,w,.13,trim)
  for(let s of [-1,1])box(x+s*.098,y+.8,z+.111,.04,.61,.073,steel)
 }
}
function core(w,d,h,c=white,roof=slate,base=-4){
 box(0,base,0,w,h-base-.16,d,c,'wall',.75)
 box(0,base-.01,0,w+.082,-base+.39,d+.082,0xa0a39e,'wall')
 solid(0,base,0,w,h-base,d)
 box(0,h-.16,0,w+.28,.16,d+.28,roof,'roof')
 if(roof!==0){
  for(let s of [-1,1]){
   box(s*w/2,h-.26,0,.16,.56,d+.23,c)
   box(0,h-.26,s*d/2,w,.56,.15,c)
  }
 }
}
function ends(w,d,h,N,style=0){
 for(let s of [-1,1])local(w*s/2,0,0,-PI/2*s,()=>{
  if(style===1)for(let t of [-.41,-.14,.14,.41])box(t*d,0,.046,.32,h,.16,sky)
  if(style!==2)seq(N,i=>win(style===3?d*.22:0,i*h/N+1.03,style===1?.75:1.27,h/N*.45,2))
  else for(let y of [.5,h*.5,h-.25])box(0,y,.045,d,.12,.12,sky)
 })
}
function cap(x,y,z,w,d,h=1.4,c=white){
 box(x,y,z,w,h,d,c,'wall')
 box(x,y+h,z,w+.29,.143,d+.27,slate,'roof')
}
function dish(x,y,z,r){
 pole(x,y,z,.093,.92,grey)
 for(let i=0;i<20;i++){
  const p=(j,u)=>[x+r*u*cos(j*PI/10),y+.87+r*(.39*u*u+.43*u*sin(j*PI/10)),z+r*u*.9*sin(j*PI/10)]
  for(let u of [0,.5])quad(p(i,u+.5),p(i+1,u+.5),p(i+1,u),p(i,u),milk)
 }
 pole(x,y+.86,z,.036,r*.8,iron)
}
function door(x,w,h,z=0){
 local(x,0,z,0,()=>{
  win(0,.16,w,h,Math.max(2,2*Math.round(w/2.58)),0,true)
  box(0,-1.34,.48,w+.47,1.516,1.15,0xbcb4aa,'pave')
 })
}
function sill(x,y,z,w,d=1.6,c=white){
 box(x,y,z+d/2,w,.16,d,c)
 box(x,y+.16,z+d-.032,w+.04,.073,.12,grey)
}
function first(){
 section('第一教学楼')
 local(137.8,-4.04,-2.6,PI/2,()=>{
  const w=91.4,d=16.25,h=16.75
  core(w,d,h);ends(w,d,h,4)
  for(let a of [-7.65])box(a,h,0,.4,.56,d+.01,stone)
  for(let s of [-1,1])box(0,h+.012,s*.16,w,.037,.084,0x909499)
  for(let x=-44;x<45;x+=5.99)box(x,h,0,.062,.036,d-.4,0x656c70)
  dish(-9.46,h,2.15,1.39);cap(-14.64,h,-4,7.1,5.4,.19,stone)
  faces(d/2,s=>{
   for(let side of [-1,1]){
    for(let i=0;i<12;i++){
     const x=side*(5.49+i*3.14)
     box(x-1.54*side,0,.087,.62,h-.36,.26,0x94bfd4,'wall')
     seq(4,f=>win(x,f*4.12+.88,1.47,f===3?2.54:2.24))
    }
    box(side*3.55,0,.158,.45,h,.42,sky)
   }
   for(let f=1;f<4;f++){
    win(0,f*4.12+.39,5.58,3.23,6)
    box(0,f*4.12+.08,.26,6.93,.31,.66,milk)
   }
   box(0,h-.66,.24,w-6,.24,.67,milk)
   door(0,5.67,3.41)
   sill(0,3.64,0,s===1?7.17:13.5,s===1?1.35:2.08,s===1?white:0x9d5942)
   buildingPlate('第一教学楼',0,3.47,s===1?1.445:2.175,3.18,.66)
   if(s===-1)for(const x of [-5.73,5.73])box(x,-.2,1.7,.44,3.89,.43,milk)
  })
 })
 for(let [x,z,w,d,a,h,n] of [[131.83,-56.21,15.87,10.02,PI/2,12.54,5],[116.94,45.52,30.35,8.34,0,12.4,9]]){
  local(x,-4.04,z,a,()=>{
   core(w,d,h);ends(w,d,h,3)
   faces(d/2,()=>row(w,n,(u,i,p)=>{
    seq(3,f=>win(u,1+f*4.07,1.47,2.2))
    if(i)box(u-p/2,0,.12,.51,h,.31,0xa3c6d4)
   }))
   if(n===9)for(let t=-12;t<=12;t+=3.2)box(t,h,0,.048,.035,d-.22,grey)
  })
 }
}
function second(){
 section('第二教学楼')
 local(197,-4.09,-111.2,-.639,()=>{
  const h=18.65,d=17.38
  local(-26.26,0,.12,0,()=>{
   core(11.75,18.4,22.83,0xf2ece0)
   faces(9.2,s=>{
    seq(5,i=>{win(2.06*s,.94+4.37*i,4.52,2.41,4);if(s<0)win(3.71,i*4.37+1.1,1.7,1.52)})
   })
   local(-5.875,0,0,PI/2,()=>seq(5,i=>win(-1,i*4.37+1.22,1.38,1.91)))
  })
  local(3.53,0,0,0,()=>{
   core(47.84,d,h,0xf2ebdb)
   faces(d/2,s=>{
    seq(4,f=>{
     let y=f*4.53
     box(0,y+3.86,.136,47.84,.42,.46,white)
     row(47.55,8,(x,i,p)=>{
      if(!f&&s>0&&i===2)door(x,5.34,3.33)
      else win(x,y+.88,5.32,2.56,6)
      if(f&&i%3===1){
       box(x+2.48,y+.25,.34,.85,.51,.54,white)
       panel(x+2.48,y+.33,.62,.71,.35,grey)
      }
     })
    })
    if(s===1){
     for(let i=0;i<=8;i++)solid(i*5.944-23.78,.12,1.13,.46,4,.63,false)
     for(let i=0;i<=8;i++)box(i*5.944-23.78,.12,1.13,.46,4,.63,milk)
     sill(0,4.02,.01,47.84,1.62,stone)
     sill(-8.92,3.66,.01,7.63,3.4,0x674a3d)
     buildingPlate('第二教学楼',-8.92,3.48,3.5,3.2,.66)
    }
   })
   for(let i=-23;i<24;i+=2.05)box(i,h,0,.039,.026,d-.22,grey)
   box(-21.16,h+.01,0,5.19,.09,d-.32,0x636469,'roof')
   for(let p of [[-10.3,4.13],[-5.59,-.48],[.58,-.55]])dish(p[0],h,p[1],1.45)
  })
  local(29.71,0,0,0,()=>{
   core(4.57,14.66,h-.54,milk)
   faces(7.33,()=>seq(4,f=>win(0,4.42*f+1.29,1.71,2.01)))
   local(2.285,0,0,-PI/2,()=>{
    door(0,2.02,3.1);seq(3,f=>win(0,5.65+f*4.39,1.45,2))
   })
  })
 })
}
function fourth(){
 section('第四教学楼')
 local(-215.25,5.04,1,-PI/2,()=>{
  const h=14.25
  local(-4.21,0,0,0,()=>{
   core(67.41,18.8,h,white,0xaaa8a2)
   for(let a of [-29,29])box(a,h+.013,0,8.9,.082,18.65,0x74777a,'roof')
   for(let i=-25;i<=25;i+=2)box(i,h+.035,0,.05,.03,18.5,0x888680)
   box(0,h+.04,0,66,.045,.13,0x898b8b)
   faces(9.4,s=>{
    for(let i=0;i<3;i++){
     const y=i*4.61
     row(66.21,21,(x,j,p)=>{
      if(i===0&&j===11&&s===1)door(x,2.67,3.12)
      else win(x,y+1.14,2.36,2.47,3)
      if(!i)box(x-p*.5,0,.37,.33,4.1,.75,milk)
      if(i===2&&j%3===1)box(x+1.48,y+.2,.13,.29,3.66,.32,0x81b3c7)
     })
     box(0,y+4.16,.17,67.62,.36,.63,i===2?sky:milk)
    }
    if(s>0){sill(3.16,3.8,0,6.92,2.27);buildingPlate('第四教学楼',3.16,3.61,2.359,3.14,.65)}
   })
  })
  for(let [x,w,d,H,n] of [[34.86,10.72,15.32,18.45,4],[-39.91,4.1,15.7,h-.25,3]]){
   local(x,0,0,0,()=>{
    core(w,d,H)
    faces(d/2,()=>{
     box(0,H-.63,.11,w,.51,.28,sky)
     seq(n,j=>row(w,w>5?3:1,u=>win(u,1.16+j*4.52,1.92,2.32)))
    })
    ends(w,d,H,n)
   })
  }
 })
}
function eastMess(){
 section('二食堂')
 for(let [x,z,w,h,N,count] of [[211.7,-189.94,28.12,11.45,3,8],[202.45,-207.18,11.16,9.6,2,4]]){
  local(x,.28,z,1.08,()=>{
   const d=12.95
   core(w,d,h)
   faces(d/2,s=>{
    row(w,count,(u,i,p)=>{
     seq(N,f=>{
      if(f===0&&i===Math.floor(count/2)&&s===1)door(u,p*.77,2.72)
      else win(u,.84+f*h/N,p*.61,N===3?2.25:2.69,3)
     })
     if(i)box(u-p/2,.06,.16,.45,h-.13,.36,N===3?sky:0xbdcfd3)
    })
    box(0,h-.55,.12,w,.38,.39,sky)
    if(s===1)sill(w/count/2,3.02,0,4.2,2.23,white)
   })
   ends(w,d,h,N,1)
   for(let i=-w/2+3;i<w/2;i+=3)box(i,h,0,.048,.03,d-.18,grey)
  })
 }
}
export function teaching(){first();second();fourth();eastMess()}
export function libraryWings(){
 const ivory=0xefeada
 // Long west stack, its narrower return, and the bridge over the entrance hall.
 for(let [x,z,w,d,h,turn] of [[-198.83,-90.8,24.86,15.77,19.51,PI/2],[-202.18,-109.41,12.46,9.11,19.31,PI/2],[-170.85,-103.17,9.97,6.92,18.97,0],[-160.55,-95.29,16.6,5.17,21.38,PI/2]]){
  local(x,4.34,z,turn,()=>{
   core(w,d,h,ivory,x<-190?0xd0cbbe:slate)
   faces(d/2,s=>{
    if(x===-198.83&&s===-1){
     for(let f=0;f<5;f++){
      win(-4.07,f*3.85+.91,15.32,1.94,15)
      for(let v of [.18,.41])box(0,f*3.85+v,.08,w,.07,.17,0xc0a893)
     }
     return
    }
    row(w-.32,Math.round(w/3.35),(u,i,p)=>{
     if(x===-198.83&&s===1&&u< -5)return
     for(let f=0;f<5;f++)win(u,f*h/5+1.01,1.65,h/5*.49,2)
    })
   })
   if(x< -190){
    for(let j=-w/2+.6;j<w/2-.46;j+=.76)box(j,h+.01,0,.065,.036,d-.22,white)
    for(let j=-d/2+.6;j<d/2-.46;j+=.76)box(0,h+.01,j,w-.22,.035,.057,white)
   }
  })
 }
 local(-198.83,4.34,-78.37,0,()=>{
  for(let f=0;f<5;f++){
   box(0,f*3.85+.48,.07,15.7,.13,.18,stone)
   box(0,f*3.85+.72,.081,15.73,.073,.18,0xc5ad98)
  }
  for(let x of [-4.71,4.48])box(x,0,.22,.23,19.72,.5,stone)
  box(-2.23,-.28,.75,2.16,19.97,1.56,ivory,'wall')
  solid(-1.42,0,.96,3.95,19.72,1.98,false)
  for(let j=0;j<18;j++){
   const p=(i,y,r)=>[-1.19+sin(i*PI/18)*r,y,cos(i*PI/18)*r+.018]
   const band=(y,Y,r,c,k='flat')=>quad(p(j,y,r),p(j+1,y,r),p(j+1,Y,r),p(j,Y,r),c,k)
   band(-.32,19.69,1.53,ivory,'wall')
   for(let f=0;f<5;f++){
    const y=3.84*f+.48
    band(y,y+.111,1.55,0xc4a993)
    band(y+.21,y+.27,1.55,0xc4a993)
    if(j>=8||f===4)continue
    band(y+.73,y+2.69,1.56,0x4b6876,'glass')
    band(y+.66,y+.76,1.61,steel)
    band(y+2.66,y+2.75,1.61,steel)
    if(j%2===0)box(...p(j,y+.69,1.58),.061,2.04,.061,steel)
   }
   quad(p(j,19.69,1.53),p(j+1,19.69,1.53),[-1.19,19.69,0],[-1.19,19.69,0],stone)
  }
 })
 local(-182.4,4.34,-100.22,0,()=>{
  box(0,-.46,-.59,17.56,5.06,5.95,ivory,'wall')
  solid(0,-.46,-.59,17.56,5.06,5.95)
  box(0,4.54,-.59,17.56,.27,5.97,stone)
  local(-6.3,0,2.395,0,()=>win(0,4.83,3.4,3.23,4,0,true))
  box(0,4.81,-.61,17.56,6.94,5.99,ivory,'wall')
  win(2.31,5.34,11.01,5.47,11,2.417)
  box(0,11.49,1,17.55,.32,6.54,ivory)
  for(let x of [-8.42,8.42])box(x,4.72,2.84,.43,7.11,.58,ivory)
  box(0,11.75,0,17.56,7.38,7.13,ivory,'wall')
  box(0,19.12,0,17.7,.18,7.28,slate)
  faces(3.565,()=>{for(let y of [12.05,15.65])win(0,y+.44,16.67,2.21,17)})
  for(let s of [-1,1])box(0,19.25,s*3.55,17.66,.45,.19,ivory)
 })
 local(-162.98,4.34,-90.81,0,()=>{
  core(5.32,13.92,21.48,ivory,slate)
  for(let i=1;i<6;i++)box(0,i*3.58,6.98,5.32,.091,.12,stone)
 })
 local(-164.85,4.34,-100.11,0,()=>{
  core(10.83,12.95,18.98,ivory,slate)
  for(let j=0;j<7;j++)box(-5.27+j*1.53,19,0,.13,2.46,.15,milk)
  box(-.68,21.4,0,9.73,.17,.22,milk)
  for(let j=-3;j<=3;j++)box(-.65,21.28,j*.77,9.72,.1,.11,milk)
  for(let i=0;i<7;i++)box(-5.26+i*1.53,21.26,0,.13,.2,4.93,milk)
  faces(6.475,s=>{if(s<0)row(10.78,4,u=>seq(5,f=>win(u,.93+f*3.71,1.48,1.99)))})
 })
}
export function thirdSides(){
 for(let s of [-1,1]){
  local(s*42.5,0,-2.75,-s*PI/2,()=>{
   box(0,-1,.11,45.5,18.93,.24,white,'wall')
   seq(5,f=>{
    const y=3.55*f
    row(43.44,11,(x,i)=>{
     if(i!==5+s*3)win(x,y+.94,2.98,1.59,3,.23)
    })
    box(0,y+.31,.29,45.56,.27,.34,0xe0ded4)
   })
   win(11.84*s,.46,4.13,16.76,5,.46)
   for(let i=1;i<15;i++)panel(11.84*s,.46+i*1.09,.544,4.13,.059,steel)
  })
  local(s*36,0,-32.51,PI,()=>{
   box(0,-.42,.14,12.39,15.16,.28,milk)
   for(let f=0;f<4;f++)win(s*3.35,1.07+3.52*f,3.21,1.87,3,.29)
  })
  box(36*s,18.2,-8.34,3.3,.25,3.58,iron)
  for(let j=0;j<4;j++)box(36*s-1.35+.9*j,18.45,-8.34,.071,.127,3.58,steel)
 }
}
function ridge(w,d,y,h,c,rib=0){
 for(let s of [-1,1]){
  const p=(x,t,off=0)=>[x,y+h*t+off,s*d*(1-t)*.5]
  quad(p(-w/2,0),p(w/2,0),p(w/2,1),p(-w/2,1),c,'roof')
  let x=w*s/2
  quad([x,y,-d/2],[x,y,d/2],[x,y+h,0],[x,y+h,0],stone)
  box(0,y-.08,s*d/2,w,.14,.12,steel)
  if(rib)for(let a=-w/2+.36;a<w/2;a+=rib)line(p(a,0,.017),p(a,1,.017),.035,steel)
 }
 box(0,y+h,0,w+.18,.098,.148,steel)
}
function gallery(id,x,z,w,d,N,a,b,r,bays,towers){
 section(id+'栋宿舍')
 local(x,b,z,a,()=>{
  let h=r-b,sl=h/N,outer=d/2,depth=1.72
  const high=id>=9,pale=id===3||high,red=[1,5,6].includes(id)
  local(0,0,-depth/2,0,()=>{
   core(w,d-depth,h,red?0xc78566:milk,id===1?slate:light)
   ends(w,d-depth,h,N,high?3:2)
  })
  box(0,h-.18,outer-depth/2,w+.24,.18,depth+.05,id===1?slate:light,'roof')
  box(0,h-.38,outer,w,.66,.23,white)
  for(let u=-w/2+3;u<w/2;u+=high?3.23:4.23)box(u,h+.018,0,.042,.03,d-.22,id===1?grey:0xb8b6af)
  local(0,0,outer-depth,0,()=>{
   for(let f=0;f<N;f++){
    let y=f*sl
    box(0,y,depth/2,w,.19,depth+.14,white)
    row(w,bays,(u,i,p)=>{
     const near=towers.some(t=>abs(u-t)<1.94)
     if(near)return
     win(u-p*.22,y+.24,p*.32,sl*.75,1)
     win(u+p*.18,y+sl*.32,p*.41,sl*.47,2)
     if(high||i%2===0)box(u-p/2,y,depth-.19,high?.22:.14,sl,.25,high?sky:steel)
     if(!f&&(i===1||i===bays-2||id===3||!high&&abs(u)<3))return
     if(!f)solid(u,0,depth,p,1,.21,false)
     box(u,y+.18,depth,p,.61,.16,white)
     box(u,y+1.07,depth,p,.058,.064,iron)
     for(let k of [-.34,0,.34])box(u+k*p,y+.76,depth,.037,.33,.04,steel)
    })
   }
   for(let u of towers){
    solid(u,0,depth/2,3.84,h,depth+.18,false)
    if(u===towers[0])buildingPlate(id+' 栋',u,high?2.99:2.61,depth+.175,1.42,.78)
    box(u,-.6,depth/2,3.84,h+.6,depth+.18,white,'wall')
    box(u,h-.19,depth/2,3.94,.28,depth+.3,white)
    for(let s of [-1,1])box(u+1.88*s,0,depth+.111,.19,h,.17,pale?sky:stone)
    seq(N,f=>{
     if(!f&&high)door(u,2.31,2.69,depth+.105)
     else win(u,f*sl+.97,high?1.84:1.41,sl*.45,2,depth+.13)
    })
    if(high){
     cap(u,h,.57-outer,3.61,d-.17,2.13,white)
     win(u,h+.48,1.65,1.21,2,.57-outer+(d-.17)/2)
    }
   }
   if(!high)for(let u of (id===1?[-24.09,24.09]:id===5?[-17]:id===6?[19.98]:[])){
    box(u,.18,depth/2,2.59,2.54,depth+.11,milk)
    solid(u,.18,depth/2,2.59,2.54,depth+.11,false)
    door(u,2.42,2.49,depth+.095);sill(u,2.72,depth,3.41,.84,0x965145)
   }
  })
  local(0,0,-outer,PI,()=>{
   for(let f=0;f<N;f++)row(w-.48,bays,(u,i,p)=>{
    if(high)win(u,sl*f+1,p*.84,sl*.46,3)
    else {
     for(let s of [-1,1])win(u+s*p*.22,sl*f+.91,p*.24,1.33,1)
     if(id===1&&i%2===0)box(u+p*.5,sl*f,.26,.5,sl,.55,0x9f5b45)
    }
   })
   for(let u of towers){
    box(-u,0,.12,3.38,h,.34,white)
    for(let f=0;f<N;f++)win(-u,f*sl+1,2.44,sl*.43,3,.31)
   }
  })
  if(id===1)for(let i=0;i<8;i++){
   let u=(i-3.5)*6.69
   box(u,h,-4.56,2.54,.35,2.59,0x806e64)
   box(u,h+.35,-4.56,2.22,.052,2.22,0x282b31)
  }
  if(id===5||id===6)for(let j of (id===5?[-18.2,20.5]:[20.4])){
   for(let i=-1;i<=1;i++)for(let k=-1;k<=1;k++)box(j+i*1.08,h+.05,-1.57+k*.91,1,.11,.8,0xa5a7a1)
  }
 })
}
function dorm2(){
 section('2栋宿舍')
 local(63.2,4.02,-83.23,0,()=>{
  const w=80.15,d=13.86,h=13.7
  core(w,d,h,white,light);ends(w,d,h,4,1)
  faces(d/2,s=>{
   row(72.89,18,(u,i,p)=>{
    for(let f=0;f<4;f++){
     let y=f*3.33
     if(!f&&i===9&&s===1)door(u,2.05,2.67)
     else win(u,y+.82,1.99,1.83)
     if(s===-1||f>0){
      for(let j=0;j<3;j++)panel(u,y+.86+j*.26,.24,2.17,.047,iron)
      for(let q of [-1,0,1])panel(u+q,y+.85,.25,.044,.6,steel)
      if(i%2===0){box(u+1.36,y+.39,.32,.73,.54,.46,white);panel(u+1.36,y+.47,.556,.64,.37,grey)}
     }
    }
    if(s===1&&i%2===1)box(u-p/2,0,.23,.53,h,.53,sky)
   })
   for(let u of [-38.19,38.19]){
    box(u,0,.15,3.77,h,.36,white)
    seq(4,f=>win(u,f*3.33+1.02,1.73,1.33,2,.35))
   }
   if(s===1)for(let j=1;j<=9;j++)box((j-5)*8.1,3.19,.21,8.1,.22,.48,sky)
   if(s===1)buildingPlate('2 栋',2.03,2.94,.533,1.42,.78)
  })
  box(0,h+.01,0,.17,.22,d,stone)
  for(let u of [-34.7,34.7])box(u,h+.02,0,.16,.19,d,stone)
 })
}
function dorm4(){
 section('4栋宿舍')
 local(171,3.75,-143.8,-.654,()=>{
  const h=17.23
  for(let [u,w] of [[-22.06,21.79],[0,19.84],[22.04,21.71]]){
   local(u,0,.36,0,()=>{
    core(w,12.18,h,white,0x898786)
    for(let x=-w/2+.57;x<w/2-.39;x+=1.09)for(let j=0;j<10;j++){
     let c=[0xadaca8,0x999895,0x737573,0xddd7c9,0x666767][Math.floor(2.5+2.48*sin(x*6+j*73+u))]
     quad([x-.51,h+.018,-4.8+j*1.18],[x+.51,h+.018,-4.8+j*1.18],[x+.51,h+.018,-5.92+j*1.18],[x-.51,h+.018,-5.92+j*1.18],c,'roof')
    }
    faces(6.09,s=>{
     if(s<0)box(0,.43,.014,w,h-.54,.067,0xd39475,'wall')
     row(w-.57,5,(a,i,p)=>{
      if(i===2&&s>0)return
      seq(5,f=>win(a,f*3.37+.93,2.36,1.69,3,.061))
     })
     if(s>0){
      box(0,0,.24,3.25,h+.05,.61,milk)
      if(u>0)buildingPlate('4 栋',0,3.07,.62,1.42,.78)
      for(let f=0;f<5;f++)if(!f&&u)door(0,2.34,2.81,.56);else win(0,f*3.37+.78,2.47,1.56,3,.56)
     }
    })
    cap(0,h,2.91,3.53,7.44,2.14)
    win(0,h+.67,1.94,1.12,2,6.64)
   })
  }
  for(let x of [-10.6,10.6]){
   box(x,-1,-2.7,1.53,h+1,6.19,0xbcb8ae,'wall');solid(x,0,-2.7,1.53,h,6.19)
   for(let f=0;f<5;f++)win(x,f*3.37+.9,1.14,1.5,1,.41)
  }
  ends(65.8,11.7,h,5)
 })
}
function highrise(id,x,z,w,b,r,split=false){
 section(id+'栋宿舍')
 local(x,b,z,.021,()=>{
  const h=r-b,d=17.45,sl=h/7,c=id===7?0xc66c5d:0xb7877d,dx=id===7?6.88:0
  core(w,d,h,milk,slate)
  faces(d/2,s=>{
   const n=split?5:id===7?14:19
   const gaps=split?[2]:id===7?[3,10]:[5,13]
   row(w-.39,n,(u,i,p)=>{
    let landing=gaps.includes(i)
    if(!split&&s===1&&i===gaps[0])buildingPlate(id+' 栋',u,2.62,1.323,1.33,.68)
    if(s<0&&landing){
     box(u,0,.66,p,h,1.36,white)
     for(let j=0;j<7;j++)win(u,j*sl+.82,p*.63,1.51,2,1.35)
     return
    }
    for(let j=0;j<7;j++){
     let y=sl*j
     if(!j&&landing&&s===1){solid(u,0,.62,p,3.3,1.2,false);door(u,p*.8,2.47,1.21);box(u,-.2,.62,p,3.3,1.2,0xb86955);continue}
     win(u,y+.26,p*.78,2.33,3)
     box(u,y,.68,p,.17,1.46,stone)
     box(u-p/2,y,.66,.17,sl,1.52,c)
     box(u,y+.17,1.35,p,.87,.14,i%4===0?0xe0ddd2:milk)
     panel(u,y+.3,1.428,p-.14,.59,0xf0eee8)
     for(const a of [-.28,0,.28])panel(u+a*p,y+.37,1.435,.061,.46,c)
     panel(u,y+.19,1.422,p-.12,.11,c)
     box(u,y+1.16,1.37,p,.058,.061,grey)
     if((i+j)%3===0){
      box(u+p*.28,y+1.04,1.21,.53,.44,.42,stone)
      panel(u+p*.28,y+1.1,1.44,.41,.31,grey)
     }
    }
   })
   box(0,h-.25,.71,w+.37,.32,1.73,white)
   box(0,h-.12,1.51,w+.37,.27,.13,c)
  })
  solid(0,0,d/2+.69,w,h,1.43,false)
  solid(0,0,-d/2-.69,w,h,1.43,false)
  ends(w,d,h,7)
  if(!split){
   local(dx,h,-3.52,0,()=>{
    box(0,0,0,22.6,3.21,9.31,white)
    ridge(23.6,9.94,3.21,1.45,0x686c74,.68)
    faces(4.655,()=>row(22,7,a=>win(a,.77,1.94,1.71,2)))
   })
  }
  for(let side of (split?[0]:id===7?[-1]:[-1,1])){
   const u=side*(w/2-7.12)
   for(let a of [-4.69,0,4.69]){
    for(let v of [-7.52,-4.61,-1.72])box(u+a,h,v,.18,2.71,.22,steel)
    box(u+a,h+2.62,-4.62,.16,.19,6.11,steel)
   }
   for(let v of [-7.52,-4.61,-1.72])box(u,h+2.62,v,10.08,.21,.21,id===7?rust:stone)
  }
  if(id===7)row(w-.91,split?5:14,(u,i,p)=>{
   for(let v of [2.95,6.25]){
    const q=(a,j)=>[u+a*(p/2-.092),h+.44+j*.91,v+1.33-j*2.49]
    quad(q(-1,0),q(1,0),q(1,1),q(-1,1),0x354a69,'roof')
    for(let a of [-1,1]){
     box(u+a*(p/2-.1),h,v-1.15,.071,1.35,.073,steel)
     line(q(a,0),q(a,1),.063,steel)
    }
    for(let j of [0,.33,.66,1])line(q(-1,j),q(1,j),.047,steel)
   }
  })
  else{
   cap(-1.96,h,4.16,3.66,2.85,.74,stone)
   for(let j=0;j<3;j++)pole(16+j*2.32,h,-7.43,.92,1.49,steel,.91,16)
  }
 })
}
export function dorms(){
 gallery(1,-12.2,-83.02,59.8,14.13,4,0,4.02,16.49,18,[-27.94,27.94])
 dorm2()
 gallery(3,126.5,-103.4,38.9,7.8,4,-.657,3.94,16.16,11,[-17.47,17.47])
 dorm4()
 gallery(5,-18.8,-110,46.6,10.15,6,0,9.8,28.57,14,[-21.36])
 gallery(6,28.7,-110,47.1,10.15,6,0,9.8,28.61,14,[21.58])
 highrise(7,151.8,-205.63,39.85,9.01,31.9)
 highrise(7,178.74,-205.07,13.8,5.92,28.78,true)
 highrise(8,104,-206.7,53.8,10.89,33.85)
 gallery(9,-126.03,-295.48,78.3,10.2,6,.699,18.72,39.41,24,[-18.8,23.35])
 gallery(10,-174.25,-298.45,49.4,10.1,6,-.708,18.72,39.33,16,[-6.25])
}
// Measured rows of flats. Projection direction, stair cores and roof types vary by row.
const rows=[
 [255,-158,43,-.78,-8.1,10.42,6,10,0,0,[-13.1,10.1]],
 [282,-188,33,-.78,-8.1,11.43,6,11.8,1.4,1,[-8.11,8.02]],
 [271,-133,39,-.78,-8.1,10.16,6,9.7,3.4,0,[-11.1,10.69]],
 [300,-160,26.6,-.78,-8.1,11.17,6,11.6,1.68,1,[-1.83]],
 [329,-197,55,.093,-8.34,11.26,6,11.9,-.83,1,[-17.2,0,17.2]],
 [357,-162,55,-.642,-9.52,5.17,4,8.36,.21,2,[-21.3,-10.7,.25,11.1,21.88]],
 [343,-79,64,-.633,-5.45,11.78,5,11.28,1.96,1,[-20.2,.9,21.4]],
 [398,-117,60,-.633,-8.9,4.51,4,8.4,1.22,3,[-22.6,-11.5,.41,12.1,23.3]],
 [442,-150,41,-.645,-10.26,3.07,4,10.91,1.62,3,[-13.1,.32,13.6]],
 [476,-177,31,-.645,-11.46,2.19,4,10.42,1.33,3,[-8,7.83]],
 [433,-195,82,-.644,-11.08,3.18,4,8.33,.54,2,[-35.7,-24,-12.2,-.48,11.27,22.93,34.4]]
]
export function homes(){
 for(let [x,z,w,a,b,r,n,d,v,type,stairs] of rows){
  section('家属区'+x)
  const h=r-b-(type===0?0:type===1?1.91:1.12),sl=h/n
  local(x,b,z,a,()=>local(0,0,v,0,()=>{
   core(w,d,h,type===1?0xc7876c:rust,type===0?0x989388:0)
   const bays=Math.round(w/(type===1?3.42:3.2)),side=type===2?-1:1
   faces(d/2,s=>{
    row(w-.34,bays,(u,i,p)=>{
     if(s===side&&stairs.some(t=>abs(s*u-t)<(type>=2?3.64:1.49)))return
     const balcony=(type===1&&i%4!==1||type===0&&x===271&&i%3!==1||type>=2&&s!==side&&i%3===1)
     seq(n,f=>{
      let y=f*sl
      if(balcony&&f>0){
       box(u,y,.59,p-.11,.16,1.26,stone)
       win(u,y+.31,p*.76,sl*.73,3)
       box(u,y+.16,1.14,p-.11,.76,.12,i%3===1?rust:0xe4ded4)
       box(u,y+1.07,1.14,p-.11,.059,.064,iron)
       if((i*3+f)%5===0)win(u,y+.93,p-.27,sl-1.09,4,1.07)
       for(let k of [-1,1])box(u+k*(p/2-.14),y+.18,1.14,.08,sl-.18,.088,stone)
      }else win(u,y+.83,p*.54,sl*.46,2)
     })
    })
    for(let i=1;i<n;i++)box(0,i*sl-.11,.058,w,.126,.14,0xe2c3a9)
   })
   if(type)ridge(w+.49,d+.6,h,type===1?1.91:1.12,type===1?0x8e8c8a:0x667687,.91)
   for(let t of stairs){
    let W=type>=2?7.04:type===0?2.57:3.16,D=type>=2?(x===433&&t>34?2.85:x===357||x===433?5.88:3.27):1.28
    local(t,0,side*(d/2+D/2-.17),side<0?PI:0,()=>{
     const H=h+(type===0?1.42:0)
     core(W,D,H,type===1?0xd19a81:type===0?0xad795d:rust,type===0?0x788490:0)
     if(type) local(0,H,0,PI/2,()=>ridge(D+.49,W+.42,0,type===1?1.21:.96,0x78828a))
     local(0,0,D/2,0,()=>{
      door(0,1.72,sl*.81)
      for(let i=1;i<n;i++)if(type>=2)for(let s of [-1,1])win(s*1.62,i*sl+.92,1.56,1.42)
      else win(0,i*sl+.56,W*.59,sl*.62)
      if(type<2)for(let s of [-1,1])box(s*(W/2-.15),.1,.09,.23,H-.13,.23,stone)
     })
    })
    if(type===0)for(let k of [-1,1]){
     box(t+3.44*k,h+.07,-2.56,3.51,.3,2.48,0x838568)
     for(let j=-1;j<=1;j++)box(t+3.44*k,h+.37,-2.56+j*.73,3.26,.16,.46,0x727d47)
    }
   }
  }))
 }
}
const annexes=[
 [-98,-157,34.55,10.6,2,0,7.7,14.28,0,7],[-99,-212.9,35.3,9.13,2,0,7.7,14.27,1,6],
 [-113,-187,49,9,2,PI/2,7.7,14.34,1,11],[-80.6,-186,52,11.4,2,PI/2,7.7,14.77,2,9],
 [-182,-121.46,40.9,12.7,2,0,6.49,13.5,3,10],[-204,-136,27,12,2,PI/2,6.72,13.5,2,7],
 [-193,-164,22.4,13.61,2,0,13.97,22,4,5],[-135.65,-169.25,54,10.75,2,PI/2,11.27,18.45,5,13],
 [-190,-187,20,11.57,2,PI/2,15.22,22.6,6,5],[-218,-157,24,14,1,0,8.07,12.15,0,6],
 [-239,-121,54,18,2,PI/2,5.34,12.34,7,10],[-111,-234.82,72,10.5,1,.031,15.28,19.2,3,16],
 [-5.6,-196.6,33.5,8.3,2,.435,15.87,22.92,6,8],[144,-174,24,14,2,-.38,11.86,18.9,2,5],
 [56,-203.5,29.7,8.25,1,.015,11.92,16.4,0,8]
]
export function annex(){
 for(let [x,z,w,d,n,a,b,r,t,N] of annexes){
  section(x===56?'食堂北侧附楼':'附楼'+x)
  local(x,b,z,a,()=>{
   const pitch=t===6?2.06:t===5?.39:1.04,h=r-b-pitch*.53,sl=h/n
   core(w,d,h,t===6?0xe3c8b4:0xf0eee6,0,-6)
   faces(d/2,s=>row(w-.45,N,(u,i,p)=>{
    seq(n,j=>{
     if(j===0&&i===Math.floor(N/2)&&s>0)door(u,1.87,Math.min(sl*.83,2.98))
     else win(u,j*sl+.83,Math.min(2.21,p*.51),Math.min(sl*.49,2.19),2)
    })
    if(t===1&&s===1)box(u-p/2,0,.26,.27,h,.5,milk)
   }))
   const tint=[0x69a9ce,0x579cc9,0x8f5245,0x7aabc5,0x8392a0,0x383b41,0x827c70,0x595e64][t]
   ridge(w+.51,d+.63,h,pitch,tint,t===5?2.91:.67)
   const patch=(x,width,s,c)=>{
    const q=(u,f)=>[x+u*width/2,h+.04+pitch*f,s*(1-f)*(d+.63)*.5]
    quad(q(-1,0),q(1,0),q(1,1),q(-1,1),c,'roof')
   }
   if(t===1)row(w-3,N,(u,i)=>patch(u,2.11,x===-99?-1:1,0xe9ede8))
   if(t===3)for(let u of (x===-111?[-21,-9]:[-18,-9,5,10]))for(let s of [-1,1])patch(u,3.63,s,0x885044)
   if(x===-80.6)patch(3.44,4.13,1,0x666f7c)
   if(x===144)patch(5.68,12.36,1,0x92becf)
   if(t===5)for(let u of [-14.16,6.25,17.25,22.9])pole(u,h+.24,-2,.29,.8,steel)
   if(t===7){
    for(let s of [-1,1])patch(-17.15,19.74,s,0x72a8c5)
    cap(3.75,h+.22,0,20.58,5.14,3.37,0xaba094)
    for(let j=-4;j<5;j++)win(3.75+2.14*j,h+1.34,1.76,1.64,2,2.57)
   }
   if(x===-98||x===-99)patch(w/2-3.51,6.9,-1,0x894a40)
   if(x===56)for(let s of [-1,1])patch(9.64,10.53,s,0x507fa0)
  })
 }
}
