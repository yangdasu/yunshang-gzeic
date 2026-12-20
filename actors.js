import * as T from 'three'
import {scene,camera,canvasTex,rand,sin,cos,min,abs,PI,tau,clamp,smooth,lerp} from './engine.js'
import frogFile from './assets/frog.mesh'
import studio from './assets/frog.webp'
export const roles=['奶娃','美团肥嘟嘟','牛来']
const V=(...a)=>new T.Vector3(...a),sides=[-1,1]
const honey=0xffd229,fur=0xc9974c,pink=0xaa8584
const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const ball=new T.SphereGeometry(1,28,18)
function joint(p){
 const j=new T.Group();p.add(j);return j
}
function mesh(p,g,mat=paint){
 const m=new T.Mesh(g,mat);p.add(m);m.receiveShadow=true;return m
}
function tint(g,color){
 const p=g.attributes.position,a=new Float32Array(p.count*3),c=new T.Color()
 for(let i=0;i<p.count;i++){
  const rgb=typeof color==='function'?color(p.getX(i),p.getY(i),p.getZ(i),i):color
  c.set(rgb).toArray(a,3*i)
 }
 g.setAttribute('color',new T.BufferAttribute(a,3));return g
}
function oval(p,c,x,y,z,w,h,d,rz=0,rx=0,ry=0){
 const m=mesh(p,tint(ball.clone(),c));m.position.set(x,y,z);m.scale.set(w,h,d)
 m.rotation.set(rx,ry,rz);return m
}
// Periodic quad rings with shared normals along the closing meridian.
function surface(p,n,k,sample,color){
 const g=new T.BufferGeometry(),a=[],index=[]
 for(let i=0;i<=n;i++)for(let j=0;j<k;j++){
  const v=sample(i/n,j*tau/k);a.push(v.x,v.y,v.z)
  if(i<n){const u=i*k+j,w=i*k+(j+1)%k;index.push(u,u+k,w,w,u+k,w+k)}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(index);g.computeVertexNormals()
 return mesh(p,tint(g,color))
}
function loft(parent,profile,color){
 // Each cross section specifies height, half-width, front and rear reach.
 const line=new T.CatmullRomCurve3(profile.map(([y,r,f,b])=>V(r,y,(f+b)/2)),false,'catmullrom')
 const center=new T.CatmullRomCurve3(profile.map(([y,r,f,b])=>V(0,y,(b-f)/2)),false,'catmullrom')
 return surface(parent,profile.length*5,64,(t,a)=>{
  const v=line.getPoint(t)
  return V(v.x*cos(a),v.y,v.z*sin(a)+center.getPoint(t).z)
 },color)
}
function tube(parent,profile,color,flat=1){
 const path=new T.CatmullRomCurve3(profile.map(([x,y,z])=>V(x,y,z)),false,'catmullrom')
 const width=new T.CatmullRomCurve3(profile.map((q,i)=>V(q[3],i,0)),false,'catmullrom')
 const frames=path.computeFrenetFrames(32,false)
 return surface(parent,32,20,(t,a)=>{
  const i=Math.round(t*32),r=width.getPoint(t).x
  return path.getPoint(t).addScaledVector(frames.normals[i],r*cos(a)).addScaledVector(frames.binormals[i],r*flat*sin(a))
 },color)
}
function tone(a,b,t){return new T.Color(a).lerp(new T.Color(b),clamp(t))}
function kangaroo(body){
 loft(body,[
  [.16,0,0,0],[.18,.215,.194,.206],[.23,.312,.301,.277],[.33,.368,.376,.326],
  [.49,.386,.421,.329],[.65,.352,.397,.291],[.84,.303,.314,.232],[1.01,.248,.232,.194],
  [1.13,.231,.227,.179],[1.21,.242,.28,.181],[1.29,.244,.369,.181],[1.41,.233,.283,.175],
  [1.49,.195,.23,.148],[1.53,.129,.166,.103],[1.549,0,.037,-.037]
 ],(x,y,z)=>tone(honey,0xffed95,smooth(.0,.32,1-(x/.31)**2-((y-.565)/.4)**2)*smooth(.09,.27,-z)))
 loft(body,[[.942,0,.422,-.422],[.963,.094,.529,-.286],[1.021,.18,.607,-.136],
 [1.107,.215,.64,-.055],[1.185,.222,.607,-.036],[1.273,.213,.485,.005],[1.34,.174,.331,.013],[1.373,0,.157,-.157]],honey)
 loft(body,[[1.057,0,.625,-.625],[1.078,.062,.663,-.582],[1.144,.112,.691,-.567],[1.203,.107,.679,-.565],[1.231,.072,.647,-.572],[1.24,0,.613,-.613]],(x,y,z)=>tone(0x632110,0xa64015,(y-1.08)*6-x*1.1))
 for(const s of sides){
  tube(body,[[s*.127,1.396,-.015,.043],[s*.166,1.509,-.012,.067],[s*.208,1.618,.003,.091],[s*.257,1.708,.02,.099],[s*.285,1.779,.035,.071],[s*.293,1.808,.04,.034],[s*.297,1.814,.042,.001]],honey)
  oval(body,0xfff8d4,s*.104,1.4,-.248,.064,.065,.048,0,0,-s*.29)
  oval(body,0x401e0e,s*.099,1.4,-.29,.04,.043,.028)
  oval(body,0xfffffd,s*.099+.012,1.416,-.315,.011,.011,.007)
 }
 const tail=joint(body);tail.position.set(0,.343,.193)
 tube(tail,[[0,.047,-.08,.04],[0,.015,.022,.117],[0,-.077,.207,.093],[0,-.073,.361,.068],[0,.019,.459,.048],[0,.108,.491,.032],[0,.132,.493,.001]],honey)
 return tail
}
function bull(body){
 const skin=(x,y,z)=>tone(0xb47c38,0xd7a65c,.5+.24*cos(y*6)+.06*sin(405*x+sin(170*y)+288*z))
 loft(body,[[.448,0,.01,-.01],[.47,.172,.158,.15],[.537,.275,.238,.221],[.687,.336,.292,.286],
 [.83,.333,.295,.264],[1,.3,.262,.227],[1.141,.309,.245,.224],[1.235,.285,.227,.219],
 [1.319,.193,.181,.193],[1.378,.201,.192,.208],[1.481,.259,.26,.244],
 [1.604,.274,.261,.238],[1.698,.239,.226,.199],[1.767,.164,.165,.141],[1.803,.082,.09,.07],[1.811,0,.01,-.01]],skin)
 // Low eyelids, brow ridges and a two-lobed muzzle.
 for(const s of sides){
  tube(body,[[s*.17,1.685,.003,.068],[s*.228,1.721,.012,.06],[s*.291,1.779,.021,.042],[s*.333,1.841,.018,.028],[s*.334,1.875,.008,.021],[s*.33,1.886,.003,.001]],(x,y)=>tone(0x382735,0x685054,(y-1.715)*5))
  oval(body,fur,s*.291,1.645,.014,.134,.061,.052,s*.52)
  oval(body,0xb68055,s*.298,1.65,-.005,.112,.045,.04,s*.52)
  const eye=joint(body);eye.position.set(.114*s,1.596,-.231);eye.rotation.y=-s*.387
  oval(eye,0xffe6c6,0,0,-.012,.071,.023,.013,-s*.115)
  oval(eye,0x36211c,-s*.008,-.001,-.023,.031,.018,.008)
  oval(eye,0x1e1214,-s*.009,0,-.029,.015,.013,.004)
  oval(eye,0xffecd4,-s*.017,.004,-.034,.004,.004,.003)
  oval(eye,fur,0,.036,-.007,.086,.034,.031,-s*.106)
  oval(eye,0xc58b42,0,-.032,-.004,.074,.021,.023,-s*.12)
  tube(eye,[[-s*.076,.067,-.022,.001],[-s*.048,.082,-.022,.012],[s*.011,.086,-.017,.011],[s*.067,.071,.001,.006],[s*.092,.059,.011,.001]],0x684024)
 }
 loft(body,[[1.288,0,.348,-.348],[1.304,.083,.423,-.206],[1.338,.134,.464,-.149],
 [1.39,.151,.486,-.129],[1.443,.142,.477,-.134],[1.496,.104,.411,-.145],[1.516,.074,.368,-.162],[1.536,0,.249,-.249]],(x,y,z)=>tone(0x88666d,0xc59893,.44+(y-1.39)*2))
 for(const s of sides){
  oval(body,0x9b767d,.051*s,1.468,-.434,.041,.025,.02,-s*.25)
  oval(body,0x603e41,.051*s,1.47,-.45,.025,.011,.007,-s*.25)
 }
 tube(body,[[-.128,1.383,-.406,.001],[-.094,1.382,-.45,.004],[0,1.385,-.487,.006],[.094,1.382,-.45,.004],[.128,1.383,-.406,.001]],0x492c34)
}
// The supplied sculpture has a baked studio texture and no armature.
// Store gait offsets on the GPU. The seated pose reshapes the hips and opens room for moving arms.
let frogGeometry,frogMap
export async function prepareRoles(){
 const file=Uint8Array.from(atob(frogFile),c=>c.charCodeAt(0))
 const [raw,map]=await Promise.all([new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(),new T.TextureLoader().loadAsync(studio)])
 frogMap=map;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const [n,count]=new Uint32Array(raw,0,2)
 const p=Float32Array.from(new Int16Array(raw,8,3*n),a=>a*.91/15000)
 const uv=new Uint16Array(raw,8+6*n,2*n),idx=new Uint16Array(raw,8+10*n,count)
 const geo=frogGeometry=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2,true))
 geo.setIndex(new T.BufferAttribute(idx,1));geo.computeVertexNormals()
 const morph=Array.from({length:4},()=>new Float32Array(p.length))
 for(let i=0;i<p.length;i+=3){
  const [x,y,z]=[p[i],p[i+1],p[i+2]],s=Math.sign(x),a=abs(x)
  const leg=1-smooth(.092,.59,y),arm=smooth(.335,.409,a)*smooth(.47,.597,y)*(1-smooth(.81,1.31,y))
  morph[0][i+2]=s*(arm*.112-leg*.245)
  morph[s>0?1:2][i+1]=leg*.145
  // Keep the head of the original sculpt. Tuck welded parts inside the seated torso.
  const blend=smooth(1.278,1.49,y)
  morph[3][i]=x*(blend-1)
  morph[3][i+1]=lerp(1.136,y+.19,blend)-y
  morph[3][i+2]=lerp(.284,z+.232-(y-.88)*.065,blend)-z
 }
 geo.morphTargetsRelative=true;geo.morphAttributes.position=morph.map(a=>new T.BufferAttribute(a,3))
}
function frog(body){
 const mat=new T.MeshLambertMaterial({map:frogMap,emissiveMap:frogMap,emissive:0xffffff,emissiveIntensity:.46,color:0xb8b8b8})
 // Blend the lower edge of the baked neck into the untextured seated chest.
 const amount={value:0}
 mat.onBeforeCompile=shader=>{
  shader.uniforms.riding=amount
  shader.vertexShader='varying float restHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrestHeight=position.y;')
  shader.fragmentShader='varying float restHeight; uniform float riding;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 neck=vec3(0.878,0.659,0.181)*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(0.001));
   outgoingLight=mix(outgoingLight,neck,riding*(1.-smoothstep(1.48,1.604,restHeight)));
   #include <opaque_fragment>`)
 }
 const m=mesh(body,frogGeometry,mat)
 m.frustumCulled=false
 const seated=joint(body)
 loft(seated,[
  [.717,0,-.309,.309],[.744,.148,-.167,.446],[.801,.257,-.074,.527],[.912,.346,.016,.607],
  [1.052,.389,.072,.63],[1.196,.396,.103,.621],[1.297,.376,.102,.579],[1.39,.339,.09,.522],
  [1.489,.304,.074,.469],[1.548,.272,.058,.441],[1.607,.235,.041,.418],[1.664,.197,.014,.383],[1.703,.145,-.028,.348],[1.716,0,-.17,.17]
 ],(x,y,z)=>tone(tone(0xe8bd55,0xf2d476,smooth(1.25,1.66,y)),0xffefd7,smooth(-.065,.16,1-(x/.322)**2-((y-1.11)/.252)**2)*(1-smooth(-.015,.103,z))))
 return {weights:m.morphTargetInfluences,seated,amount}
}
// A continuously tapered surface follows shoulder, elbow and wrist. Legs use the same path.
function limb(p,c,r0,r1,r2){
 const n=20,k=16
 const shape=surface(p,n,k,()=>V(),c),g=shape.geometry,attr=g.attributes.position
 const v=V(),dir=V(),front=V(),side=V(),a=V(),b=V(),axis=V(1,0,0)
 shape.frustumCulled=false
 return (start,mid,end)=>{
  a.subVectors(mid,start);b.subVectors(end,mid)
  for(let i=0;i<=n;i++){
   const t=i/n,h=1-t
   dir.copy(a).multiplyScalar(h).addScaledVector(b,t).normalize()
   front.crossVectors(dir,axis).normalize();side.crossVectors(front,dir).normalize()
   const r=(r0*h*h+2*r1*h*t+r2*t*t)*Math.sqrt(clamp(min(t*7,h*12)))
   v.copy(start).multiplyScalar(h*h).addScaledVector(mid,2*h*t).addScaledVector(end,t*t)
   for(let j=0;j<k;j++){
    const ca=r*cos(tau*j/k),sa=r*sin(tau*j/k)
    attr.setXYZ(i*k+j,v.x+side.x*ca+front.x*sa,v.y+side.y*ca+front.y*sa,v.z+side.z*ca+front.z*sa)
   }
  }
  attr.needsUpdate=true;g.computeVertexNormals()
 }
}
function links(group,style,s){
 const cow=style===2,roo=style===1,c=[0xe8bf5a,honey,fur][style]
 const armGroup=joint(group),hand=joint(armGroup),shoe=joint(group)
 const arm=limb(armGroup,c,cow?.13:.108,cow?.144:.122,cow?.06:.067)
 const leg=limb(armGroup,c,cow?.161:roo?.135:.105,cow?.171:roo?.144:.128,cow?.082:roo?.095:.057)
 if(cow){
  oval(hand,pink,0,-.012,0,.056,.075,.056)
  for(let i=-1;i<3;i++)oval(hand,pink,.012*s,-.062,.023*i-.012,.03,.044,.017,-s*.35)
  oval(hand,pink,-s*.048,-.018,-.028,.024,.044,.025,s*.71)
  oval(shoe,pink,0,0,-.03,.124,.082,.153)
  for(let i=-1;i<=1;i++)oval(shoe,pink,i*.066,-.019,-.128,.053,.058,.081)
 }else if(roo){
  oval(hand,honey,0,0,0,.085,.081,.099)
  oval(shoe,honey,0,0,-.058,.114,.133,.182,0,.32)
 }else{
  oval(shoe,0x95602d,0,-.008,-.023,.085,.064,.128)
  for(let i=-1;i<=1;i++)oval(shoe,0x77431b,s*(i*.054+.017),-.043,-.119,.043,.033,.098,-s*.05,.01,-s*(.22+i*.2))
  oval(hand,0xa06a36,0,0,0,.064,.06,.073)
  for(let i=-1;i<=1;i++)oval(hand,0x6a4628,s*i*.034,-.025,-.039,.022,.039,.037)
 }
 const shoulder=V(),elbow=V(),hip=V(),knee=V(),end=V()
 return (bike,swing,lift,y,forward)=>{
  shoe.visible=armGroup.visible=!!(bike||style)
  if(!armGroup.visible)return
  const palm=hand.position,ankle=shoe.position
  if(bike){
   const seat=bike.hub>.525?.774:.834
   shoulder.set(s*(style?.205:.276),seat+(roo?.534:.541),.254)
   elbow.set(s*(roo?.483:.458),seat+.206,-.071)
   palm.copy(bike.grips[s>0?1:0]);palm.y+=.018
   hand.rotation.x=1.02
   hip.set(s*.149,seat+.132,.321);knee.set(s*.278,seat-.061,-.099)
   ankle.set(s*.156,.269,.032)
   shoe.scale.set(.83,roo?.72:1,.82);shoe.rotation.x=0
  }else{
   shoulder.set(s*(cow?.189:.18),y+(cow?1.249:.92),forward)
   elbow.set(s*(cow?.423:.405),y+(cow?.997:.792),forward+(cow?.09:-.235)+swing*.11)
   palm.set(s*(cow?.46:.229),y+(cow?.661:.672),forward+(cow?-.071:-.316)+swing*(cow?.235:.064))
   hand.rotation.x=roo?1.1:.1
   hip.set(s*.156,y+(cow?.73:.424),forward+.024)
   knee.set(s*(cow?.211:.359),y+(cow?.339:.223)+lift*.47,forward-.065-swing*.104)
   ankle.set(s*(cow?.214:.255),(cow?.078:.139)+lift,(cow?-.006:-.185)-swing*(cow?.263:.146))
   shoe.scale.setScalar(1);shoe.rotation.x=roo?.449:.01
  }
  end.copy(palm);end.y-=.008
  arm(shoulder,elbow,end)
  leg(hip,knee,ankle)
 }
}
export function mascot(style){
 const group=joint(scene),body=joint(group),drop=shadow()
 group.name=roles[style];group.add(drop)
 const form=[frog,kangaroo,bull][style](body),parts=sides.map(s=>links(group,style,s))
 function tick(dt,speed,t,bike=null,phase=0,run=false){
  const moving=speed>0?1:0
  const swing=sin(phase)*moving*(run?1:.74),hop=abs(swing)
  const y=bike?(style===0?(bike.hub>.525?0:.06):(bike.hub>.525?.765:.825)-(style===1?.15:.497)):sin(t*2.7)*.006+hop*(style===1?.091:.028)
  const forward=bike?(style?.33:0):0
  body.scale.setScalar(bike&&style===1?.79:1)
  body.position.set(0,y,forward)
  body.rotation.set(bike?(style?-.103:0):moving*-.039,bike?0:.035*sin(1.67*t),bike?0:swing*.036)
  drop.scale.set(bike?.84:1.2,bike?2.55:1.26,1)
  if(!style){
   form.seated.visible=!!bike;form.amount.value=bike?1:0
   form.weights[0]=bike?0:swing
   for(let i=0;i<2;i++)form.weights[i+1]=bike?0:Math.max(0,(i?-1:1)*cos(phase))*moving
   form.weights[3]=bike?1:0
  }else if(style===1){
   form.rotation.x=bike?-.52:-.05+sin(t*3)*.07;form.rotation.y=sin(t*2.5)*.156
  }
  parts.forEach((pose,i)=>pose(bike,sides[i]*swing,Math.max(0,sides[i]*cos(phase))*moving*(run?.163:.096),y,forward))
 }
 tick(0,0,0)
 return {group,tick,sleeve:[0xe8bf5a,honey,fur][style]}
}

function shadow(){
 const shade=canvasTex(128,128,g=>{
  const gradient=g.createRadialGradient(64,64,0,64,64,64)
  gradient.addColorStop(0,'rgba(18,24,29,.57)');gradient.addColorStop(1,'rgba(18,24,29,0)')
  g.fillStyle=gradient;g.fillRect(0,0,128,128)
 })
 const drop=new T.Mesh(new T.PlaneGeometry(1.22,.8),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}))
 drop.rotation.x=-PI/2;drop.position.y=.032;return drop
}
export function atmosphere(){
 let geo=new T.BufferGeometry(),p=new Float32Array(1500*3)
 for(let i=0;i<p.length;i+=3){p[i]=rand(-21,21);p[i+1]=rand(-16,16);p[i+2]=rand(-21,21)}
 geo.setAttribute('position',new T.BufferAttribute(p,3))
 const tex=canvasTex(64,64,g=>{g.fillStyle='white';g.beginPath();g.arc(32,32,29,0,tau);g.fill()})
 const snow=new T.Points(geo,new T.PointsMaterial({color:0xffffff,size:.104,transparent:true,opacity:.83,map:tex,depthWrite:false}))
 const rainGeo=new T.BufferGeometry(),drops=new Float32Array(3000*3)
 rainGeo.setAttribute('position',new T.BufferAttribute(drops,3))
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xd8f0fa,transparent:true,opacity:.39,depthWrite:false}))
 snow.frustumCulled=rain.frustumCulled=false;scene.add(rain,snow)
 let birds=[]
 for(let i=0;i<13;i++){
  let a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,0,0,-.24,0,0,.27,0,0,.27,0,0,-.24,1,0,0],3))
  let m=new T.Mesh(a,new T.MeshBasicMaterial({color:0x334254,side:T.DoubleSide}))
  scene.add(m);birds.push(m)
 }
 return (dt,t,weather,show=true)=>{
  birds.forEach(m=>m.visible=show);if(!show){snow.visible=rain.visible=false;return}
  for(let i=0;i<birds.length;i++){
   let a=t*.069+i*.045,j=i%5,m=birds[i];m.position.set(115*cos(a)+j*4,37+j*1.31+sin(t+i)*1.53,78*sin(a)-61+j*3.6);m.rotation.y=-a;m.rotation.z=sin(t+i)*.16
   let b=m.geometry.attributes.position;b.array[1]=b.array[16]=sin(t*4.3+i)*.48+.12;b.needsUpdate=true
  }
  rain.visible=weather===1;snow.visible=weather===2
  if(!weather)return
  let fall=weather===1?17:2.7
  for(let i=0;i<p.length;i+=3){
   p[i+1]-=fall*dt;p[i]+=(weather===1?3:sin(t+i)*1.1)*dt
   if(p[i+1]<-16){p[i+1]+=32;p[i]=rand(-21,21)}
   if(weather===1){
    let j=i*2
    drops[j]=p[i];drops[j+1]=p[i+1];drops[j+2]=p[i+2];drops[j+3]=p[i]-.067;drops[j+4]=p[i+1]+.38;drops[j+5]=p[i+2]
   }
  }
  rain.position.copy(camera.position);snow.position.copy(camera.position)
  geo.attributes.position.needsUpdate=true;rainGeo.attributes.position.needsUpdate=true
 }
}
