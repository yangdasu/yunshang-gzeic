import {teaching,libraryWings,thirdSides,dorms,homes,annex} from './buildings.js'
import {dining} from './dining.js'
import * as T from 'three'
import {scene,camera,renderer,uni,mats,textures,V,col,clamp,smooth,lerp,rand,pick,sin,cos,sqrt,PI,abs,min,max,hypot,atan2,round,floor,tau,quad,box,pole,local,world,solid,hit,line,rect,wallSign,canvasTex,colliders,buildings,treeSpots,roads} from './engine.js'
import {section,vertical} from './engine.js'
import {spans,ground,school,shadow,gateX,gateZ,gateAngle,approach} from './site.js'
const white=0xf6f3e8,blue=0x71b5ce,iron=0x405563,steel=0xc4cdd1,clay=0xc58065,tile=0x506075
function facade(w,d,floors,style,back=false){
 const h=floors*3.55,face=d/2,bal=(style==='pink'||style==='gallery')&&!back
 const count=round(w/(style==='blue'?3.7:style==='red'?4.3:4.1)),step=w/count
 const wide=style==='blue'?.46:style==='red'?.55:.74
 const trim=style==='pink'?0xcd7c73:style==='red'?0xf6dfc7:style==='white'?0xc6dfdd:blue
 const detail=style!=='red'
 if(style==='blue'||style==='white'){
  for(let i=0;i<=count;i++)box(-w/2+i*step,.12,face+.15,.38,h-.18,.48,trim)
 }
 for(let f=0;f<floors;f++){
  let y=f*3.55
  if(bal){
   box(0,y,face+.85,w,.24,1.85,white)
   if(f===0){
    for(let a of [-1,1])box(a*(w+6)/4,y+.23,face+1.65,(w-6)/2,.58,.17,trim)
   }else box(0,y+.23,face+1.65,w,.58,.17,trim)
   if(f===0){
    for(let a of [-1,1])box(a*(w+6)/4,y+1.12,face+1.65,(w-6)/2,.078,.11,iron)
   }else box(0,y+1.12,face+1.65,w,.078,.11,iron)
   for(let j=0;j<=count*3;j++)if(f>0||abs(-w/2+j*step/3)>3)box(-w/2+j*step/3,y+.78,face+1.65,.046,.37,.05,iron)
  }else if(style!=='blue')box(0,y+.12,face+.12,w,.18,.22,style==='red'?0xb36f59:white)
  for(let i=0;i<count;i++){
   let x=-w/2+step*(i+.5),a=step*wide/2,winTop=y+2.82,winBottom=y+.95
   if(!back&&f===0&&abs(x)<step*.72){a=step*.49;winBottom=.19;winTop=3.06}
   let c=pick([0x5f8b9f,0x7296a6,0x96bacb,0xbad3dc,0x536a80])
   if(bal){
    if(i%2===0&&(f!==0||abs(x-step*.5)>2.9))box(x-step*.5,y,face+.79,.19,3.55,1.62,white)
    winBottom=y+.35
   }
   let z=face+.045
   quad([x-a,winBottom,z],[x+a,winBottom,z],[x+a,winTop,z],[x-a,winTop,z],c,'glass')
   if(detail){
    box(x,winTop,z+.06,2*a+.15,.105,.27,0xe3e4dc)
    box(x,winBottom-.115,z+.06,2*a+.2,.13,.25,0xd1d2c9)
    box(x,winBottom,z+.033,.075,winTop-winBottom,.066,steel)
    box(x,winTop-.47,z+.041,2*a,.06,.07,steel)
   }else{
    quad([x-.04,winBottom,z+.05],[x+.04,winBottom,z+.05],[x+.04,winTop,z+.05],[x-.04,winTop,z+.05],white)
   }
   if(style==='blue'&&f>0){
    for(let j=0;j<3;j++)box(x,winBottom+.09+j*.25,z+.167,a*2.08,.036,.058,iron)
    for(let j of [-1,0,1])box(x+a*j,winBottom,z+.166,.036,.68,.058,steel)
   }
   if(style==='blue'&&i%3===1&&f>0){
    box(x+a+.38,y+.56,face+.28,.82,.53,.47,white)
    box(x+a+.38,y+.62,face+.53,.67,.39,.018,0x9fa9ac)
   }
  }
 }
 box(0,h-.05,face+.07,w+.48,.27,.42,white);box(0,h+.21,face+.07,w+.49,.15,.44,trim)
 if(style==='gallery'&&!back){
  box(0,-.52,face+1.84,6.2,.68,3.65,0xc5c0b5,'wall')
  box(0,3.15,face+1.84,6.56,.27,3.6,white)
  box(0,3.42,face+1.84,6.68,.1,3.73,blue)
  for(let s of [-1,1])pole(s*2.8,.12,face+3,.16,3.04,white)
 }
 if(w>=27&&!back&&!bal){
  box(0,3.12,face+1.31,9,.34,3.8,white)
  box(0,3.46,face+1.31,9.2,.12,3.85,trim)
  for(let s of [-1,1])pole(3.77*s,.1,face+2.68,.18,3.03,white)
  for(let j=0;j<2;j++)box(0,.05+j*.105,face+1.5-j*.15,8.1,.13,3.25-j*.29,0xc2bcb3)
 }
}
function gable(x,h,z,w,d,color){
 for(let s of [-1,1]){
  quad([x-w/2,h,z+s*d/2],[x+w/2,h,z+s*d/2],[x+w/2,h+2.35,z],[x-w/2,h+2.35,z],color,'roof')
  let l=x+w*s/2
  quad([l,h,z-d/2],[l,h,z+d/2],[l,h+2.35,z],[l,h+2.35,z],white)
  box(x,h-.12,z+s*d/2,w+.26,.2,.19,white)
 }
 box(x,h+2.25,z,w+.17,.21,.2,0x9ca5ac)
}
function block(x,z,w,d,floors,style='white',angle=0,base=ground(x,z),label=null,roof=null){
 if(label)section(label);else if(abs(x)>45||z<-40)section(style+'_'+x+'_'+z)
 local(x,base,z,angle,()=>vertical(roof===null?1:(roof-base)/(floors*3.55+.18),()=>{
  const h=floors*3.55
  box(0,-6,0,w,h+6,d,style==='red'?clay:0xfffef5,'wall',.66)
  box(0,-3,0,w+.13,3.65,d+.13,style==='red'?0x8c6556:0x9baeb8)
  solid(0,-6,0,w,h+6,d)
  shadow(0,0,0,w*1.58,d*2)
  if(style==='pink'){
   // Recessed ground-level lobby between two open gallery runs.
   let z=d/2+1.83
   box(0,0,z,5.7,3.26,.42,0xf2e5d4,'wall')
   box(0,.21,z+.24,4.88,2.91,.06,0x63879a,'glass')
   for(let x of [-2.4,-1.2,0,1.2,2.4])box(x,.21,z+.3,.078,2.91,.09,iron)
   box(0,2.68,z+.3,4.88,.075,.08,iron)
   for(let x of [-.12,.12])box(x,1.04,z+.38,.035,.55,.06,white)
   for(let x of [-2.9,2.9])box(x,.22,z+1.82,.28,2.92,.28,white)
   box(0,3.13,z+.95,6.7,.27,2.9,white)
   box(0,3.4,z+.95,6.77,.105,2.98,tile)
   for(let j=0;j<3;j++)box(0,-.22,z+1.3,6.5-j*.31,.33+j*.095,3.9-j*.49,0xb6b6b2,'wall')
  }
  if(label&&label.includes('宿舍')&&w>20){
   const front=d/2+(style==='gallery'||style==='pink'?1.74:0)
   const height=style==='gallery'||style==='pink'?3.26:3
   for(let side of [-1,1]){
    box(side*2.77,-1,front+.26,.31,1+height,.48,0xe4ded3,'wall')
    box(side*1.3,.12,front+.19,2.44,height-.18,.08,0x42555c,'glass')
    for(let i=0;i<2;i++)box(side*(.12+i*1.27),.19,front+.27,.06,height-.32,.065,steel)
   }
   box(0,-.65,front+.68,5.98,.74,1.72,0xafb0ac,'wall')
   if(!['pink','gallery'].includes(style))box(0,height,front+.79,6.48,.24,2.06,white)
  }
  facade(w,d,floors,style)
  local(0,0,0,PI,()=>facade(w,d,floors,style,true))
  for(let s of [-1,1])local(w/2*s,0,0,-PI/2*s,()=>{
   for(let a of [-1,1])box(a*(d/2-.55),0,.045,.35,h,.16,style==='red'?0xa56b57:blue)
   for(let f=0;f<floors;f++){
    let y=f*3.55
    box(0,y+1,.03,1.28,1.33,.12,0x617788,'glass')
    box(0,y+1.65,.106,1.28,.06,.045,steel);box(0,y+1,.106,.073,1.33,.045,steel)
   }
  })
  if(x===197){
   for(let side of [-1,1]){
    local(side*(w/2-3.6),0,d/2+.33,0,()=>{
     const high=h+(side<0?3.91:.15)
     box(0,-3,0,7.37,high+3,3.76,white,'wall')
     solid(0,0,0,7.37,high,3.76)
     box(0,high,0,7.95,.25,4.22,0x53565a)
     for(let j=0;j<(side<0?6:5);j++){
      box(0,j*3.55+.97,1.9,3.67,1.87,.12,0x667789,'glass')
      for(let k=-2;k<=2;k++)box(k*.88,j*3.55+.95,1.98,.061,1.92,.09,white)
     }
    })
   }
   for(let f=1;f<5;f++){
    box(0,3.55*f+.82,d/2+.52,47.4,2.18,.16,0x799197,'glass')
    for(let i=-25;i<=25;i++)box(i*.94,3.55*f+.86,d/2+.625,.059,2.16,.08,white)
    box(0,3.55*f+.71,d/2+.58,47.7,.135,.39,white)
    box(0,3.55*f+2.54,d/2+.62,47.7,.058,.09,steel)
   }
   box(-24.8,h,-.14,12.15,3.92,16.46,0xedece4,'wall')
   box(-24.8,h+3.93,-.14,12.53,.23,16.74,0x454952,'roof')
   for(let j=-2;j<=2;j++)box(-24.8+j*2.22,h+.87,8.16,1.74,2.18,.15,0x637a86,'glass')
   for(let [x,z] of [[-9,3],[-3,-2],[4,-2]]){
    pole(x,h+.19,z,.09,.8,steel);pole(x,h+1,z,.38,.38,white,1.38,14)
   }
  }
  if((style==='gallery'||style==='blue'||style==='pink')&&w>17){
   for(let s of [-1,1])local(s*(w/2-1.58),0,d/2+.55,0,()=>{
    box(0,0,0,3.22,h+.22,2.76,style==='pink'?0xda8d7b:0x87bac8,'wall')
    box(0,h+.22,0,3.6,.16,2.97,white)
    
    for(let f=0;f<floors;f++){
     box(0,f*3.55+.63,1.39,2.31,2.37,.05,0x57778d,'glass')
     for(let a of [-1,1])box(a*.45,f*3.55+.63,1.46,.055,2.37,.046,white)
     box(0,f*3.55+1.9,1.46,2.39,.08,.047,white)
    }
   })
  }
  box(0,h,0,w+.5,.18,d+.6,style==='blue'||x===197||x===-12.2?0x494d55:style==='gallery'?0xbabbb2:0x89939b,'roof')
  for(let s of [-1,1])box(w/2*s,h,0,.22,.5,d,white)
  if(label&&style!=='red'){
   const dark=label==='1栋宿舍'||label==='4栋宿舍'||label==='第四教学楼'||label==='二食堂'||label==='第一教学楼'||label==='第二教学楼'||style==='pink'
   const top=dark?0x44494f:0xe0ddd0
   box(0,h+.16,0,w-.12,.035,d-.12,top,'roof')
   for(let j=-w/2+3;j<w/2-.5;j+=3.55)box(j,h+.195,0,.035,.025,d-.23,dark?0x757979:0xaca9a2)
   for(let t of [-1,1])box(0,h+.17,t*(d/2-.08),w,.26,.145,white)
   if(label==='第一教学楼'&&w>50){
    for(let t of [-1,1])box(t*7.15,h+.17,0,.42,.72,d+.24,0x696e74)
    box(0,h+.18,0,14.2,.16,15.8,0x85898c,'roof')
    pole(-8.78,h+.2,-4.8,1.42,.7,0xddddda,1.53,16)
    local(0,0,0,PI,()=>{
     box(0,3.05,d/2+1.06,18.51,.39,2.12,0x924731)
     for(let j=-3;j<=3;j++)box(j*2.26,.18,d/2+.35,1.97,2.8,.13,0x4a7481,'glass')
     for(let a of [-1,1])box(a*7.82,.11,d/2+1.8,.48,2.96,.48,white)
    })
   }
   if(label==='1栋宿舍'){
    for(let j=0;j<7;j++){
     let a=-23.78+j*7.9
     box(a,h+.18,-4.4,2.46,.71,2.61,0x756e65)
     box(a,h+.88,-4.4,2.1,.08,2.23,0x3e4244)
    }
   }
   if(label==='4栋宿舍'){
    for(let j of [-21.4,-11,-2.5,7.2,17.7]){
     box(j,h+.15,2.59,3.5,2.33,7.02,0xeee9df,'wall')
     box(j,h+2.48,2.59,3.91,.17,7.32,0x41454a,'roof')
     box(j,h+1.12,6.15,2.6,.99,.08,0x697881,'glass')
    }
   }
   if(label==='9栋宿舍'||label==='10栋宿舍'){
    for(let j of (w>60?[-18,23]:[-5])){
     box(j,h+.18,0,4.12,1.36,d+.2,0xd2d1ca)
     box(j,h+1.54,0,4.36,.21,d+.64,0x41464f,'roof')
    }
   }
   if(label==='5栋宿舍'||label==='6栋宿舍'){
    box(0,h+.19,0,w,.38,.26,white)
    for(let t of [-1,1])box(t*(w/2-.44),h+.2,0,.47,.37,d,0x99968e)
   }
   if(label==='第四教学楼'&&w>50){
    for(let j of [-29.2,21.4])box(j,h+.19,0,.37,.18,d,0x777d78)
    box(-34,h+.19,-1,11,.28,12.77,0x696862,'roof')
   }
  }
  if(style==='pink'||style==='red'){
   if(style==='red')gable(0,h+.12,0,w+.8,d+.8,0x687681)
   else{
    box(0,h,-2.82,25.2,2.12,8.08,white)
    gable(0,h+2.12,-2.82,25.72,8.56,0x707a86)
    for(let j of [-20,-15,15,20])for(let t of [-1,1]){
     box(j,h+.18,t*4.28,3.99,.58,3.89,0xd7d5cb)
     box(j,h+.76,t*4.28,3.71,.08,3.58,0x50576a)
    }
    for(let s of [-1,1])for(let i=-5;i<=5;i++){
     if(s<0&&abs(i)<4||label==='8栋宿舍'||abs(i*4.1)>w/2-2)continue
     let x=i*4.1
     quad([x-1.87,h+.36,s*(d/2-.7)],[x+1.87,h+.36,s*(d/2-.7)],[x+1.87,h+1.58,s*(d/2-2.8)],[x-1.87,h+1.58,s*(d/2-2.8)],0x314464,'roof')
    }
   }
  }else if(w>19&&!label){
   for(let a=-w/2+6;a<w/2-3;a+=22){
    box(a,h,0,4,1.68,3.8,0xe8e6dc);box(a,h+1.68,0,4.4,.22,4.2,0x78818a)
    box(a+3,h,0,1.1,.8,2,0xb9c5c1)
   }
  }
 }))
}
function atrium(){
 local(-108,3.89,-97,0,()=>vertical(1.147,()=>{
  for(let s of [-1,1]){
   block(s*36,-3,13,46,5,'white',0,0)
   vertical(.821,()=>block(s*36,-28.5,12.3,8,5,'white',0,0))
  }
  vertical(.823,()=>{
  block(0,-17,59,8,5,'white',0,0)
  for(let x of [-18,0,18]){
   block(x,-22,13.4,10,5,'white',PI,0)
   for(let j=0;j<14;j++){
    let p=(i,h)=>[x+6.68*cos(i*PI/14),h,-27-4.2*sin(i*PI/14)]
    quad(p(j,0),p(j+1,0),p(j+1,17.9),p(j,17.9),0xe7e8df,'wall')
    quad(p(j,17.9),p(j+1,17.9),[x,17.9,-27],[x,17.9,-27],tile,'roof')
   }
  }
  })
  for(let side of [-1,1]){
   box(26*side,0,12,11.5,17.7,14,white,'wall')
   solid(26*side,0,12,11.5,17.7,14)
  }
  box(0,-.15,-1.85,15.2,14.39,16.2,0xf7f5ea,'wall');solid(0,0,0,16,18,12)
  for(let f=0;f<5;f++){
   if(f===4)continue
   box(0,f*3.55+.47,6,40,2.75,.3,0xa4cad8,'glass')
   box(0,f*3.55+.07,10,40,.27,9,white)
   box(0,f*3.55+.35,14.36,40,.79,.22,0xc4d5d7)
   box(0,f*3.55+1.28,14.4,40,.065,.07,iron)
   for(let i=-19;i<=19;i+=2)box(i,f*3.55+.75,14.4,.074,.53,.07,iron)
  }
  for(let x of [-18,-14,-10,10,14,18])box(x,0,12.6,.43,18,.5,white)
  for(let j of [-1,1]){
   for(let f=0;f<5;f++){
    box(j*14.42,f*3.55+.12,5.2,12.94,3.41,.6,0xeee5d7,'wall')
    box(j*14.42,f*3.55+1,4.84,11.62,1.75,.14,0x6c8185,'glass')
   }
  }
  box(0,17.91,21.58,55,.4,1.72,white)
  for(let j=0;j<28;j++){
   let a=(j/28-.5)*PI,b=((j+1)/28-.5)*PI
   let p=(t,y,r=9.2)=>[sin(t)*r,y,13+cos(t)*r]
   for(let f of [0,1,2,3]){
    let y=f*3.55
    quad(p(a,y),p(b,y),p(b,y+3.56),p(a,y+3.56),f===2||f===3?0x91b7c2:0x403836,f===2||f===3?'glass':'flat')
    for(let [y0,r,h] of [[y,9.32,.19],[y+2.72,9.25,.065]]){
     quad(p(a,y0,r),p(b,y0,r),p(b,y0+h,r),p(a,y0+h,r),white)
    }
   }
   if(j%2===0)box(...p(a,0,9.25),.105,14.42,.105,steel)
   for(let y of [3.5,10.62,14.22]){
    quad(p(a,y-.31,9.75),p(b,y-.31,9.75),p(b,y+.38,9.75),p(a,y+.38,9.75),white)
    quad(p(a,y+.38,9.75),p(b,y+.38,9.75),p(b,y+.38,0),p(a,y+.38,0),0x9caab0,'roof')
   }
  }
  solid(0,0,14,17,18,16.8)
  for(let s of [-1,1]){
   for(let j=0;j<4;j++){
    let x=s*(18.5-j*.83),z=18.5-j*.3
    quad([x-.26,0,z],[x+.26,0,z],[x-5*s+.32,18.4,z+1.72],[x-5*s-.32,18.4,z+1.72],white)
    quad([x-.26,0,z-.32],[x+.26,0,z-.32],[x-5*s+.32,18.4,z+1.4],[x-5*s-.32,18.4,z+1.4],white)
    for(let side of [-1,1])quad([x+side*.26,0,z-.32],[x+side*.26,0,z],[x-5*s+side*.32,18.4,z+1.72],[x-5*s+side*.32,18.4,z+1.4],0xdeddd2)
   }
   // Recessed side bays behind the perforated screens.
   box(s*31.4,-.34,20.52,21.85,18.22,2.32,0xd5d8d5,'wall')
   solid(s*31.4,0,20.52,21.85,18.22,2.32)
   box(s*39.85,0,21.73,4.71,17.92,.26,0xe7c2ad,'wall')
   box(s*40.14,.25,21.91,2.11,17.3,.16,0x48687a,'glass')
   for(let i=0;i<=4;i++)box(s*(39.06+i*.54),0,22.03,.057,17.79,.09,steel)
   for(let f=0;f<6;f++)box(s*31.4,f*3.55,22.08,21.76,.139,.25,white)
   for(let i=0;i<4;i++){
    let X=s*(22.6+4.16*i)
    box(X,.08,21.86,4.12,17.55,.18,0x919697,'wall')
    for(let j=-9;j<=9;j++)box(X+j*.214,.08,22,.11,17.66,.13,0xe2e3dc)
    box(X-2.07*s,0,22.07,.153,17.94,.25,white)
   }
   box(s*29,-.28,21.9,17.2,.42,.8,0xc1bbb1)
   for(let f=0;f<5;f++){
    box(s*14.37,.36+f*3.55,10.84,10.7,2.44,.27,0x854333,'wall')
    box(s*14.37,1.12+f*3.55,10.98,8.38,1.44,.17,0x476471,'glass')
    box(s*14.37,1.33+f*3.55,14.46,10.98,.075,.12,white)
   }
  }
  // A recessed curved roof between the two taller front wings.
  for(let side of [-1,1]){
   box(side*17.3,17.78,12.58,20.3,.53,18.41,white)
   for(let j=0;j<3;j++)for(let k=0;k<2;k++){
    box(side*(9.5+j*4.54),18.25,8+k*5.34,4.25,.08,5.02,0x7c7772,'roof')
   }
  }
  box(0,14.34,8.83,14.35,.25,12,0x45464a,'roof')
  for(let j=0;j<24;j++){
   let p=(i,r,y)=>[r*sin(PI*(i/24-.5)),y,13.21+r*cos(PI*(i/24-.5))]
   quad(p(j,7.17,14.59),p(j+1,7.17,14.59),p(j+1,0,14.59),p(j,0,14.59),0x40434a,'roof')
   quad(p(j,7.21,14.57),p(j+1,7.21,14.57),p(j+1,7.21,14.83),p(j,7.21,14.83),white)
  }
  for(let s of [-1,1]){
   box(s*36.39,17.74,-2.3,12.85,.55,46.05,0xa59f94,'roof')
   box(s*25.63,14.48,-6.42,8.67,.2,18.46,0x46484c,'roof')
   box(s*25.63,0,-6.42,8.42,14.49,18.44,0xf4efdf,'wall')
   solid(s*25.63,0,-6.42,8.42,14.49,18.44)
   box(s*25.68,17.74,-20,8.7,.55,9.42,0x969493,'roof')
   box(s*25.68,0,-20,8.53,17.75,9.37,white,'wall')
   solid(s*25.68,0,-20,8.53,17.75,9.37)
   for(let k of [-1,1]){
    box(s*25.63+k*4.28,14.43,-6.42,.14,.57,18.52,white)
    box(s*36.39+k*6.28,18.19,-2.3,.17,.38,46.03,white)
   }
   box(s*36.39,18.25,-2.3,12.21,.047,45.2,0x86827b,'roof')
   for(let k=0;k<4;k++)box(s*36.39,18.32,-14+k*10,12.33,.12,.18,0xdddcd6)
   for(let j=0;j<4;j++)box(s*36,18.32,-22+j*10,2.1,.86,2,0xb6b4ac)
  }
  box(0,14.19,-2,15.33,.15,16.8,0x424950,'roof')
  for(let i=-3;i<=3;i++)box(0,14.34,-2+i*2.3,15.25,.08,.15,0x9eadb1)
  for(let x of [-18,0,18])for(let f=0;f<4;f++)for(let j=0;j<12;j++){
   let p=(t,h)=>[x+6.77*cos(t),h,-27-4.28*sin(t)]
   let a=(j+.08)*PI/12,b=(j+.93)*PI/12,y=f*3.55+.89
   quad(p(a,y),p(b,y),p(b,y+1.68),p(a,y+1.68),0x638494,'glass')
  }


  box(0,18.31,21.7,55,1.32,1.4,0xb0b7b7)
  for(let i=-24;i<=24;i++){
   const x=i*1.08
   quad([x-.29,18.34,22.42],[x+.15,18.34,22.42],[x+.71,19.64,22.42],[x+.27,19.64,22.42],0xe6e7de)
  }
  box(0,19.52,21.7,55,.21,1.58,0x4383aa)
  box(0,19.74,21.7,55,.11,1.52,white)
  for(let j=0;j<48;j++)box(-23.5+j,17.72,21.88,.16,.28,1.3,0xedf2ee)
  for(let j=-2;j<=2;j++){
   box(j*1.83,.14,22.37,1.72,2.94,.1,0x345261,'glass')
   box(j*1.83,.14,22.45,.06,2.94,.054,steel)
   box(j*1.83,2.51,22.45,1.84,.07,.054,steel)
   for(let s of [-1,1])box(j*1.83+s*.09,1,22.51,.034,.61,.042,white)
  }
  for(let j=0;j<3;j++)box(0,.14+j*.115,23.48-j*.21,11,.12,2.14-j*.42,0xf3ede1,'wall')
  box(0,3.29,22.41,14,.28,4.33,0x5894a9)
  box(0,3.56,24.51,14.18,.086,.221,0xd4e1df)
  for(let n=-6;n<=6;n++)box(n,3.17,23.58,.082,.127,1.98,0x415e6c)
  for(let n=-2;n<=2;n++)box(n*2.35+.3,3.14,23.42,.59,.056,.21,0xffedc7,'lit')
  for(let n=0;n<3;n++)box(0,.263+n*.115,24.45-n*.42,10.94,.008,.072,0x817e73)
  for(let s of [-1,1])pole(s*6.2,0,23.8,.16,3.31,steel)
  for(let i=0;i<5;i++){
   const t=(i-2)*.277
   local(9.41*sin(t),0,13+9.41*cos(t),-t,()=>wallSign('第三教学楼'[i],0,5.1,.08,1.95,1.59,'#ea6853',null,true))
  }
  for(let s of [-1,1]){
   box(s*14.17,18.074,12.55,14.07,.135,17.72,0x97938d,'roof')
   for(let x of [7.18,14.18,21.14])box(s*x,18.19,12.55,.14,.19,17.78,white)
   for(let z of [3.74,12.54,21.42])box(s*14.17,18.19,z,14.1,.19,.12,white)
   box(s*25.61,18.22,12.54,8.66,.18,17.72,0x95928a,'roof')
   box(s*25.61,18.22,-19.93,8.67,.18,9.57,0x8a867f,'roof')
   box(s*36,14.81,-28.78,12.12,.11,7.28,0xd6cbbb,'roof')
   for(let k of [-1,1])box(s*36+k*5.94,14.89,-28.78,.15,.18,7.28,white)
  }
  box(0,14.44,-10.32,14.82,.18,5.44,0xd4cbb9,'roof')
  for(let z of [-19.3,-10.15,1.02]){
   for(let s of [-1,1])box(s*32.6,18.317,z,4.24,.06,.15,steel)
  }
  thirdSides()
  box(0,-1.63,23.2,43.8,1.717,5.88,0xe3ddcd,'pave')
  for(let j=0;j<4;j++)box(0,-1.42,26.4+j*.37,42.2,1.43-j*.117,.39,0xc3c2bb,'wall')
 }))
}
function gate(){
 local(gateX,ground(gateX,gateZ),gateZ,gateAngle,()=>{
  const sand=0xdac7a9,coffee=0x734c42
  for(let s of [-1,1]){
   for(let gap of [3.94,6.43]){
    box(s*gap,.03,0,.94,5.34,3.86,sand,'wall')
    box(s*gap,0,0,1,.63,3.97,0x544d4d)
    for(let j=1;j<=7;j++)box(s*gap,j*.657,1.935,.95,.016,.014,0x8f7b6d)
    solid(s*gap,0,0,1,5.33,3.91)
   }
   box(s*5.2,3.65,0,1.65,1.63,3.72,coffee)
   for(let j=-1;j<=1;j++)box(s*5.2+j*.41,3.95,1.9,.24,1.32,.13,white)
   for(let j=0;j<3;j++){
    box(s*(7.16+j*3.25),0,-.6,.42,2.35,.44,sand)
    box(s*(7.16+j*3.25),2.35,-.6,.49,.12,.52,coffee)
   }
   box(s*10.4,0,-.6,6.5,.61,.37,sand)
   solid(s*10.4,0,-.6,6.64,2.04,.4,false)
   for(let j=0;j<32;j++)box(s*(7.13+j*.2),.6,-.6,.04,1.44,.07,iron)
   box(s*10.4,1.93,-.6,6.5,.094,.15,iron)
   for(let j=0;j<2;j++){
    box(s*6.9,5.63+j*.36,0,5.9-j*1.25,.38,4.63-j*.55,sand)
    box(s*6.9,5.93+j*.36,0,6.05-j*1.25,.12,4.83-j*.55,coffee)
   }
   box(s*3.39,.13,1.99,.28,1.51,.41,iron)
   for(let j=0;j<4;j++)box(s*(3.07-j*.23),.21,1.98,.075,1.08,.12,steel)
   for(let h of [.36,1.03])box(s*2.81,h,1.98,1.12,.093,.14,steel)
  }
  box(0,5.22,0,19.6,.42,4.76,sand,'wall')
  box(0,5.64,0,19.98,.11,4.97,coffee)
  // Two stepped cornices, a bronze name panel and a soffit under the lintel.
  for(let j=0;j<5;j++)box(0,5.77+j*.147,1.54,8.3+j*.72,.074,.14,iron)
  for(let x=-5;x<=5;x++)box(x,5.65,1.44,.074,1.72,.1,iron)
  // Front fascia aligns with the measured outer lip. Brackets tie it to the lintel.
  for(let i=-5;i<=5;i++){
   box(i*1.12,5.64,2.38,.072,.63,.084,iron)
   box(i*1.12,6.18,2.01,.082,.08,1.04,iron)
  }
  box(0,5.96,2.55,12.42,1.29,.19,0x503936)
  for(const y of [5.98,7.19])box(0,y,2.666,12.45,.044,.086,0xd3ab67)
  for(const x of [-6.15,6.15])box(x,6.,2.666,.042,1.2,.086,0xd3ab67)
  wallSign(school,0,6.06,2.738,11.94,1.09,'#ffdc7f',null,true)
  for(let j=-5;j<=5;j++)box(0,5.182,j*.409,6.89,.044,.182,0x95745b)
  for(const s of [-1,1])for(const x of [3.94,6.43]){
   box(s*x,.57,0,1.079,.126,4.03,0x887568)
   box(s*x,4.98,0,1.13,.205,4.08,0xa18a73)
   box(s*x,5.13,0,1.22,.11,4.21,sand)
   box(s*x,1.94,1.976,.32,.88,.15,0x53463c)
   box(s*x,2.038,2.063,.23,.676,.063,0xffdaa1,'lit')
   for(let h of [2.05,2.65])box(s*x,h,2.099,.28,.041,.045,0x6a5947)
  }
  for(let i=-3;i<=3;i++)box(i*1.09,5.15,.21,.84,.08,.23,0xffe8bc,'lit')
  local(-10.3,0,-4.9,0,()=>{
   box(0,0,0,6.2,3.45,8.33,sand,'wall')
   box(0,.94,0,6.26,1.84,8.42,0x476071,'glass')
   for(let j=-2;j<=2;j++)box(j*1.31,.93,4.24,.11,1.93,.13,steel)
   // Low roof and raised lane-side band, based on the local survey heights.
   box(0,3.43,0,6.76,.33,8.85,0xb6b1a4,'roof')
   for(const s of [-1,1]){
    box(0,3.69,s*4.38,6.83,.16,.13,0xe6ddce)
    box(s*3.32,3.69,0,.13,.16,8.72,0xe6ddce)
    box(s*3.146,.82,0,.12,.128,8.43,coffee)
    box(s*3.154,2.74,0,.13,.103,8.49,coffee)
    for(let i=-3;i<=3;i++)box(s*3.15,.924,i*1.36,.1,1.84,.086,steel)
   }
   box(1.48,3.75,0,.46,1.19,7.63,0xcfb695,'wall')
   box(1.48,4.94,0,.65,.116,7.84,0x6a5246)
   box(3.19,.07,1.8,.14,2.85,1.19,0x364c54)
   box(3.273,.35,1.8,.057,2.39,1.02,0x73949a,'glass')
   box(3.32,1.18,2.14,.074,.47,.04,steel)
   solid(0,0,0,6.25,3.5,8.38)
  })
  local(-8.2,.04,25,-.09,()=>{
   box(0,0,0,3.26,.66,2,iron)
   box(0,10.48,0,2.25,.12,1.37,0xab8d6f)
   box(0,.62,0,2.2,9.86,1.33,0xc9af87,'grit')
   box(0,.91,.72,1.29,9.25,.12,0x49423d)
   // Keep the entire name on a single texture and one draw call.
   const strip=canvasTex(184,school.length*160,(g,w)=>{
    g.font='135px Ink, KaiTi, serif';g.fillStyle='#ffdf93';g.textAlign='center';g.textBaseline='middle'
    g.shadowColor='#201612';g.shadowBlur=3;g.shadowOffsetY=3
    for(let i=0;i<school.length;i++)g.fillText(school[i],w*.5,84+i*160,w*.92)
   })
   mats.signGate=new T.MeshBasicMaterial({map:strip,alphaTest:.16,transparent:true})
   const top=10.064,bottom=top-school.length*.68
   quad([-.395,bottom,.815],[.395,bottom,.815],[.395,top,.815],[-.395,top,.815],0xffffff,'signGate')
   for(let j=1;j<14;j++){
    box(.78,j*.67+.4,.69,.26,.26,.19,white)
    box(0,j*.71+.59,.67,2.2,.019,.014,0x94836d)
   }
   solid(0,0,0,2.8,10,1.65)
  })
 })
}
function pavilion(x,z,y=-4.64,r=3.8){
 const pond=z!==-59
 local(x,y+(pond?.56:.23),z,0,()=>{
  const red=0xa33224,ruby=0x81271f,ochre=0xe5c180,cream=0xf6e5bd
  pole(0,-2.19,0,r*1.015,2.21,0xbac0b9,r*1.015,12)
  pole(0,-.14,0,r*1.02,.1,0xe8ded0,r*1.02,12)
  pole(0,.02,0,r*.84,.022,0xd1bb9d,r*.84,12)
  // A curved eave rises both toward its ridge and toward the six projecting corners.
  const phase=z<0?.646:.735
  function roof(base,outer,inner,rise,kick){
   const pt=(side,f,t,dy=0)=>{
    const a=phase+side*PI/3,b=a+PI/3,R=lerp(outer,inner,t)
    return [R*lerp(cos(a),cos(b),f),base+rise*(.42*t+.58*t*t)+kick*(2*f-1)**4*(1-t)**2+dy,R*lerp(sin(a),sin(b),f)]
   }
   for(let side=0;side<6;side++){
    const p=(...args)=>pt(side,...args)
    for(let j=0;j<24;j++){
     let a=j/24,b=(j+1)/24
     for(let k=0;k<7;k++){
      const u=k/7,v=(k+1)/7
      quad(p(a,u),p(b,u),p(b,v),p(a,v),[0x455363,0x667382,0x4d5d6c,0x596579][j%4],'roof')
      if(j%2===0)quad(p(a,u,.034),p(a+.012,u,.034),p(a+.012,v,.034),p(a,v,.034),0x8c959d,'roof')
      if(!j)for(let f of [.025,-.025]){
       quad(p(0,u,.16),p(f,u,.023),p(f,v,.023),p(0,v,.16),0x583f37,'roof')
      }
     }
     for(let [low,high,c] of [[-.2,-.08,ruby],[-.08,.01,ochre]]){
      quad(p(a,0,low),p(b,0,low),p(b,0,high),p(a,0,high),c)
     }
     quad(p(a,0,-.19),p(b,0,-.19),p(b,.55,-.18),p(a,.55,-.18),ruby)
    }
    const [X,Y,Z]=p(0,0)
    pole(X,Y,Z,.095,.41,0x4a4240,.008,7)
   }
  }
  function frame(radius,base,height,upper){
   for(let i=0;i<6;i++){
    const a=phase+i*PI/3,X=radius*cos(a),Z=radius*sin(a)
    pole(X,base,Z,upper?.118:.16,height,red,upper?.105:.144,10)
    if(!upper){
     pole(X,base,Z,.246,.26,0x92928e,.216,8)
     pole(X,base+.26,Z,.213,.12,cream,.18,8)
     solid(X,base,Z,.3,height,.3,false)
    }
    for(let dy of [.38,height-.61,height-.19])pole(X,base+dy,Z,upper?.13:.17,.064,ochre,upper?.13:.17)
    const angle=a+PI/6
    local(radius*.866*cos(angle),base,radius*.866*sin(angle),angle+PI/2,()=>{
     const h=height-.86
     box(0,h,0,radius,.79,.13,ruby)
     for(let dy of [h-.055,h+.69])box(0,dy,0,radius+.19,.105,.26,red)
     for(let dy of [h+.11,h+.54])box(0,dy,0,radius-.18,.045,.162,cream)
     for(let j=-2;j<=2;j++){
      const x=j*(radius-.32)/5,d=(radius-.32)/10
      for(let sign of [-1,1])quad([x-d,h+.325,sign*.087],[x,h+.54,sign*.087],[x+d,h+.325,sign*.087],[x,h+.11,sign*.087],ochre)
      for(let sign of [-1,1])quad([x-d*.63,h+.325,sign*.09],[x,h+.462,sign*.09],[x+d*.63,h+.325,sign*.09],[x,h+.188,sign*.09],ruby)
     }
     if(upper){
      box(0,0,0,radius,.51,.17,red)
      for(let j=-3;j<=3;j++)box(j*radius/8,.08,0,.056,.5,.21,cream)
      box(0,.55,0,radius,.085,.26,ochre)
     }
    })
   }
  }
  frame(2.83,0,3.63,false)
  pole(0,3.47,0,3.06,.2,0x672b21,3.1,12)
  roof(3.65,4.35,1.78,1.51,.86)
  if(pond){
   pole(0,5.02,0,2.06,.21,ruby,2.03,12)
   frame(1.88,5.18,2.21,true)
   pole(0,7.26,0,1.98,.15,ruby,2.03,12)
   roof(7.36,3.06,.13,1.98,.74)
   for(let [h,r,t,l] of [[9.27,.31,.21,.34],[9.61,.15,.23,.2],[9.81,.21,.02,.56]])pole(0,h,0,r,l,0xb88950,t,8)
  }else{
   roof(5.13,1.8,.14,1.12,.06)
   pole(0,6.22,0,.18,.63,0xba874d,.015)
  }
 })
}
function library(){
 section('图书馆');libraryWings()
 const ivory=0xf4eedb,slate=0x768391,trim=0xcbb8a7,entry=0x4985b1
 local(-160,4.34,-101,0,()=>vertical(1.342,()=>{
  // Four storeys around a recessed entrance court, with a rounded reading wing.
 
  const pt=(t,y,r=15.8)=>[-3.8-(r-2.93)*cos(t),y,3.44+(r-2.93)*sin(t)]
  for(let j=0;j<48;j++){
   const a=j*PI/96,b=(j+1)*PI/96
   const band=(low,high,r,color,k='flat')=>quad(pt(a,low,r),pt(b,low,r),pt(b,high,r),pt(a,high,r),color,k)
   band(-4,.62,15.86,0x9c9994,'wall')
   band(.62,7.12,15.8,0x517687,'glass')
   for(let l of [1.12,3.35,5.79])band(l,l+.078,15.88,steel)
   if(j%2===0)box(...pt(a,.62,15.88),.09,6.54,.09,steel)
   for(let f of [0,1]){
    const y=7.1+3.55*f
    band(y,y+3.56,15.85,ivory,'wall')
    band(y,y+.11,15.99,trim)
    if(j%6>=1&&j%6<=3){
     band(y+.86,y+2.77,15.94,0x70838e,'glass')
     band(y+2.29,y+2.35,16.03,steel)
     band(y+.78,y+.87,16.04,slate)
     box(...pt(a,y+.86,16),.052,1.9,.052,white)
    }
   }
   band(14.19,14.56,16,ivory)
   band(14.56,15.2,15.18,0x666a6a)
   band(15.18,15.43,16.46,white)
   quad(pt(a,15.43,16.46),pt(b,15.43,16.46),[-3.8,15.43,3.44],[-3.8,15.43,3.44],0x88908e,'roof')
   quad(pt(a,15.19,16.46),pt(b,15.19,16.46),[-3.8,15.19,3.44],[-3.8,15.19,3.44],ivory)
  }
  for(let i=0;i<4;i++){
   const t=(i+.5)*PI/8
   local(...pt(t,0,15.87),PI/2-t,()=>{
    box(0,.28,0,.33,7.03,.42,ivory)
    box(0,1.81,.15,4.01,4.98,.39,ivory)
    box(0,2.14,.36,3.57,4.25,.095,0x984c3f,'wall')
    for(let j=1;j<12;j++)box(0,2.14+j*.35,.414,3.52,.02,.012,0x7e4438)
   })
  }


  // Entrance canopy, side stairs and railings.
  for(let x of [-30.73,-15.59]){
   box(x,0,12.42,.25,8.66,.26,steel)
   solid(x,0,12.42,.25,8.66,.26,false)
  }
  box(-23.1,8.55,7.64,16.48,.22,10.39,0x547082,'roof')
  box(-23.1,8.47,12.86,16.64,.49,.24,entry)
  for(let i=-8;i<=8;i++)box(-23+i,8.31,7.64,.078,.21,10.33,iron)
  for(let j=0;j<24;j++){
   const z=5+j*.46,h=(24-j)*.145+.05
   box(-28.7,-.15,z,4.65,h+.15,.466,0x9e4a3c,'wall')
   box(-28.7,h,z+.152,4.61,.012,.082,0xdcc4a1)
  }
  for(let s of [-1,1]){
   let x=-28.7+s*2.36
   for(let i=0;i<=10;i++)box(x,3.45-i*.33,5+i*1.06,.086,1.04,.09,iron)
   for(const h of [3.98,4.5]){
    for(let s of [-1,1]){
     const a=x+s*.037
     quad([a,h-.036,5],[a,h-3.346,15.6],[a,h-3.274,15.6],[a,h+.036,5],iron)
     line([x,h+s*.036,5],[x,h-3.31+s*.036,15.6],.074,iron)
    }
   }
  }
  box(-28.7,-.14,3.82,4.8,3.69,2.29,0x974134)
  box(-21.2,3.32,4.44,10.66,.34,3.14,0xbab6a8)
  for(let x of [-26,-21,-16.6])box(x,0,5.72,.42,3.39,.42,0xcfcac4)
  solid(-21,0,3.36,9.5,3.16,2.69,false)
  box(-21,0,3.36,9.5,3.16,2.69,ivory,'wall')
  box(-21,.25,4.725,4.25,2.46,.08,0x33495a,'glass')
  for(let s of [-1,1])box(-21+s*3.53,1.07,4.725,1.83,1.38,.08,0x33495a,'glass')
  for(let i=-3;i<=3;i++)box(-21+i*1.46,.1,4.79,.09,3.11,.13,steel)
  for(let i=0;i<3;i++)box(-21,.02,6.46-.38*i,10.4,.13*(i+1),1.75,0xa34d3b)
  for(let i=0;i<3;i++)box(-26.49+i*2.89,14.31,4.45,.065,2.44,.07,iron)
  box(-23.6,15.58,4.45,8.1,.062,.076,iron)
  wallSign('图 书 馆',-23.6,15.54,4.52,9.6,1.92,'#e1b45d',null,true)
 }))
}
function overhead(){
 section('宿舍天桥')
 const span=(x,z,u,v,y,Y,w)=>{
  const a=atan2(v-z,u-x),l=hypot(u-x,v-z)
  local(x,0,z,a,()=>{
   for(let s of [-1,1]){
    let t=s*w/2
    quad([0,y-.55,t],[l,Y-.55,t],[l,Y+.39,t],[0,y+.39,t],0xd8d1be)
    quad([0,y+1.16,t],[l,Y+1.16,t],[l,Y+1.26,t],[0,y+1.26,t],0x648290)
    for(let i=0;i<l;i+=1.15)box(i,lerp(y,Y,i/l),t,.09,1.2,.09,0x647781)
   }
   quad([0,y,w/2],[l,Y,w/2],[l,Y,-w/2],[0,y,-w/2],0xe4ded3,'pave',l/5,1)
   quad([0,y-.54,-w/2],[l,Y-.54,-w/2],[l,Y-.54,w/2],[0,y-.54,w/2],0x9a988f)
  })
 }
 // The overhead crossing turns at the court. Both ends descend to ground.
 const joints=spans
 for(let j=1;j<joints.length;j++){
  const [x,z,y]=joints[j-1],[u,v,Y]=joints[j],l=hypot(u-x,v-z),a=atan2(v-z,u-x)
  span(x,z,u,v,y,Y,3.86)
  local(x,0,z,a,()=>{
   const h=d=>lerp(y,Y,d/l),n=Math.ceil(l/3.15)
   if(abs(y-Y)>.5){
    let count=Math.ceil(abs(y-Y)/.161)
    for(let i=0;i<count;i++){
     const d=(i+.5)*l/count,top=h(d)+.093
     box(d,top-.206,0,l/count+.006,.206,3.74,0xcbcbc3,'pave')
     box(d-Math.sign(Y-y)*(l/count*.5-.056),top+.002,0,.067,.006,3.66,0x777e7a)
    }
   }
   for(let i=0;i<=n;i++){
    const d=i*l/n
    for(let side of [-1,1])box(d,h(d),side*1.87,.097,2.76,.1,0x638695)
    if((i%3===0||i===n)&&abs(z+d*sin(a)+252)>4.2){
     const low=ground(x+d*cos(a),z+d*sin(a))
     if(h(d)>low+.62)pole(d,low,0,.42,h(d)-low-.48,0xc3bcb3)
    }
   }
   const pt=(d,ang,delta=0)=>[d,h(d)+2.73+.78*cos(ang)+delta,2.23*sin(ang)]
   for(let i=-6;i<6;i++){
    let a=i*PI/12,b=a+PI/12
    quad(pt(0,a),pt(0,b),pt(l,b),pt(l,a),0xbed3db,'roof')
    for(let k=0;k<n;k++)quad(pt(k*l/n,a,.022),pt(k*l/n,b,.022),pt(k*l/n+.105,b,.022),pt(k*l/n+.105,a,.022),0x648090)
   }
  })
 }
 box(-162.4,24.33,-265.6,4.3,.52,4.3,0xd9d7ce)
 box(-162.4,27.93,-265.6,4.54,.22,4.46,0xb4cbd1)
}
function parking(){
 section('第一教学楼停车场')
 const colors=[0xeaeae5,0x415061,0xf0ede0,0x829396,0x8c4143,0x263440,0xe2e4e3,0xc4c8c8]
 for(let j=0;j<31;j++){
  if(j%8===4)continue
  for(let row=0;row<3;row++){
   if((j*31+row*17+j*j*7)%19<8)continue
   let z=-52+(j+.5)*2.67,x=[101,106,116][row],c=colors[(j*5+row*3)%colors.length]
   let a=row===1?PI:0
   local(x,ground(x,z)+.18,z,a,()=>{
    let slope=(ground(x+2,z)-ground(x-2,z))/4*cos(a)
    const p=(x,y,z)=>[x,y+slope*x,z]
    let contour=[[-2.17,.38,.83],[-2.2,.76,.84],[-1.55,.87,.86],[-.95,1.46,.71],[.59,1.49,.71],[1.38,.89,.83],[2.17,.76,.82],[2.2,.38,.81]]
    const pt=(i,s)=>p(contour[i][0],contour[i][1],s*contour[i][2])
    for(let i=0;i<7;i++){
     quad(pt(i,1),pt(i+1,1),pt(i+1,-1),pt(i,-1),i===2||i===4?0x364e5b:c)
     for(let s of [-1,1]){
      let low=k=>p(contour[k][0],k===3||k===4?.9:.3,s*.83)
      quad(pt(i,s),pt(i+1,s),low(i+1),low(i),i===3?0x324e59:c)
      if(i===3)quad(low(i),low(i+1),p(.6,.29,s*.83),p(-.96,.29,s*.83),c)
     }
    }
    box(0,.27,0,4.2,.38,1.62,c)
    for(let side of [-1,1])for(let d of [-1,1]){
     box(d*1.45,.015+slope*d*1.45,side*.756,.6,.56,.25,0x273440)
     box(2.2*d,.61+slope*2.2*d,side*.59,.05,.16,.35,d<0?0xc24a40:0xffefcf)
    }
    shadow(0,.05,0,6.5,3.3)
   })
  }
 }
}
function hillside(){
 // Two connected wings, with stairs and balconies facing the outdoor court.
 section('宿舍球场')
 local(-157,18.88,-282,-.704,()=>{
  rect(0,0,0,35,18.4,0x32968b,'pave')
  rect(0,.04,0,28.12,15.12,white)
  rect(0,.052,0,27.94,14.94,0x499e90)
  rect(0,.073,0,.095,15,white)
  for(let s of [-1,1]){
   rect(s*11.09,.067,0,5.78,4.94,0xc56d55)
   for(let t of [-1,1])rect(s*11.1,.079,t*2.44,5.84,.096,white)
   pole(s*14.45,.03,0,.1,3.52,0x216552)
   box(s*13.57,3.39,0,1.89,.12,.14,0x216552)
   box(s*12.64,2.95,0,.09,1.08,1.8,0xe8f1ed)
   for(let [cx,r,arc] of [[s*8.2,1.8,PI],[s*12.45,6.72,PI*.55],[0,1.8,PI]]){
    const p=t=>[cx-s*r*cos(t),.084,r*sin(t)]
    for(let j=-32;j<32;j++)line(p(j*arc/32),p((j+1)*arc/32),.085,white)
   }
  }
  rect(-19.7,.012,0,4.3,17.9,0x3b8a7b)
 })
}
export function architecture(){
 section('Gate');gate();section('第三教学楼');atrium();library();dining()
 teaching();dorms()
 parking();hillside();overhead();annex();homes()
 section('TwinPavilions');pavilion(189.6,-22.8);pavilion(196.5,27.5);pavilion(244,-59,ground(244,-59),4.1)
}
