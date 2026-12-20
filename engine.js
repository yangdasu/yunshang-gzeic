import {valleySky,surfaceShader} from './valley.js'
import grassNormal from './assets/grassNormal.webp'
import slabNormal from './assets/slabNormal.webp'
import boundary from './boundary.json'
import {addFinish} from './tiles.js'
import * as T from 'three'
import noon from './assets/noon.webp'
import dusk from './assets/dusk.webp'
import leaf0 from './assets/leaf0.webp'
import leaf1 from './assets/leaf1.webp'
import leaf2 from './assets/leaf2.webp'
import grass from './assets/grass.webp'
import road from './assets/road.webp'
import pave from './assets/pave.webp'
import wall from './assets/wall.webp'
import grit from './assets/grit.webp'
import turf from './assets/turf.webp'

export const {sin,cos,sqrt,PI,abs,min,max,hypot,atan2,round,floor}=Math, tau=PI*2
export const clamp=(a,b=0,c=1)=>min(c,max(b,a)), smooth=(a,b,x)=>{let v=clamp((x-a)/(b-a));return v*v*(3-2*v)}
export const lerp=(a,b,t)=>a+(b-a)*t
let seed=5913
export function rand(a=0,b=1){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
export const pick=a=>a[floor(rand()*a.length)]
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.12,2100),renderer=new T.WebGLRenderer({canvas:document.querySelector('#view'),antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true})
export const V=(...a)=>new T.Vector3(...a),col=c=>new T.Color(c),textures={},mats={},colliders=[],buildings=[],treeSpots=[],roads=[]
export const lampPools=[]
export const uni={t:{value:0},evening:{value:0},dark:{value:0},wet:{value:0},spring:{value:0},autumn:{value:0},frost:{value:0}}
const loader=new T.TextureLoader()
export async function preload(){
 await Promise.all(Object.entries({grassNormal,slabNormal,noon,dusk,leaf0,leaf1,leaf2,grass,road,pave,wall,grit,turf}).map(async ([k,url])=>{
  const t=textures[k]=await loader.loadAsync(url)
  t.colorSpace=k.endsWith("Normal")?T.NoColorSpace:T.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping
  if(k==='noon'||k==='dusk')t.wrapT=T.ClampToEdgeWrapping
 }))
 for(let k of ['flat','grass','pave','road','turf','wall','grit','glass','lit','foliage','roof','city','ridge','pitch','leaf0','leaf1','leaf2']){
  const leaf=k.startsWith('leaf'),basic=['ridge','lit','city'].includes(k)
  const m=mats[k]=new (basic?T.MeshBasicMaterial:T.MeshLambertMaterial)({vertexColors:true,map:textures[k]||null,side:T.DoubleSide})
  if(leaf){m.alphaTest=.43;m.shadowSide=T.DoubleSide}
  m.customProgramCacheKey=()=>k
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uni)
   let pre='uniform float t,evening,dark,wet,autumn,frost,spring; varying vec3 vWorld;\n'
   s.vertexShader=pre+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vWorld=position;
   ${leaf?'transformed.x+=0.11*sin(position.z*0.6+t*1.7+position.x*.34)*uv.y;':''}`)
   surfaceShader(k,s,textures)
   let code=''
   if(leaf||k=='foliage') code=`
    vec3 c=diffuseColor.rgb;
    float factor=0.55+0.45*sin(vWorld.z*.19+vWorld.x*.065);
    vec3 ochre=vec3(c.g*(1.38+factor), c.g*(0.30+factor*.57),c.b*.57);
    float backlight=.82+.22*factor;
    vec3 canopy=c*vec3(.84,.84,1.24)*backlight;
    float shade=smoothstep(.04,.42,c.g);
    canopy=mix(canopy,vec3(.025,.054,.033)*(.5+factor),.17*(1.-shade));
    outgoingLight=mix(outgoingLight,canopy*(.88-.66*dark),.83);
    outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.2,.83,.71),evening*.73);
    outgoingLight*=.82+.16*sin(vWorld.y*1.6+vWorld.z*1.6)*cos(vWorld.x*.7+vWorld.y);outgoingLight=mix(outgoingLight,ochre*(1.0-.7*dark),autumn*.9);
    outgoingLight=mix(outgoingLight,vec3(.21,.37,.096)*(.58+.4*factor)*(1.-dark*.84),spring*.18);outgoingLight=mix(outgoingLight,vec3(.76,.81,.86)*(.66+factor*.29)*(1.-.83*dark),frost*smoothstep(.03,.23,c.g)*.89);
   `
   if(k==='glass')code=`
    vec3 dir=normalize(vWorld-cameraPosition);
    float u=sin(vWorld.x*.21+vWorld.z*.37);
    float st=fract(vWorld.y*.26);
    vec3 n=normalize(inverseTransformDirection(normal,viewMatrix));
    vec3 reflected=reflect(dir,n);
    float fresnel=pow(1.-clamp(abs(dot(dir,n)),0.,1.),3.);
    float sky=clamp(.26+vWorld.y*.012+dir.y*.47+u*.13,.07,.91);
    vec3 refl=mix(vec3(.016,.035,.06),vec3(.25,.6,.87),sky*sky);
    float horizon=smoothstep(-.05,.17,reflected.y+.052*sin(reflected.x*19.)+.027*sin(reflected.z*29.));
    refl=mix(refl, mix(vec3(.032,.070,.066),vec3(.30,.54,.73),horizon),.21+.32*fresnel);
    refl+=vec3(.025,.038,.045)*smoothstep(.63,.66,st);
    float line=sin(15.*dir.x+vWorld.y*.83)+sin(24.*dir.z+vWorld.x*.32);
    refl+=vec3(.025,.059,.078)*line*.4;
    refl+=vec3(.23,.37,.47)*smoothstep(.5,1.,dir.y+.51+u*.09)*smoothstep(.05,.45,vWorld.y/18.);
    refl+=vec3(1.,.67,.28)*evening*(.14+.12*line);
    refl=mix(refl,vec3(.65,.36,.27)*sky,evening*.57);
    vec2 wall=vec2(dot(vWorld,vec3(n.z,0.,-n.x)),vWorld.y)*vec2(.69,.595);
    vec2 cell=fract(wall),span=max(fwidth(wall),vec2(.001));
    vec2 frame=(1.-smoothstep(.008-span*.4,.02+span*.55,.5-abs(cell-.5)))*(1.-smoothstep(.13,.6,span));
    float pane=fract(sin(dot(floor(wall),vec2(12.94,7.58)))*3734.5);
    float on=step(.68,pane);
    float trim=max(frame.x,frame.y);
    refl*=vec3(.87,.89,.91)*(.79+pane*.26);
    outgoingLight=mix(refl*(.67+.43*diffuseColor.g)+outgoingLight*.13,vec3(.022,.05,.108)+on*vec3(.93,.61,.27)*(.55+.4*st),dark);
    outgoingLight+=evening*on*.24*vec3(1.,.68,.36);outgoingLight*=1.-trim*.32;
   `
   if(k==='ridge'||k==='city')code='outgoingLight*=mix(vec3(1.),vec3(.65,.60,.69),evening)*mix(vec3(1.),vec3(.044,.083,.16),dark);'
   if(!basic&&!leaf){
    s.uniforms.bakedAO={value:textures.bakedAO};s.uniforms.grade={value:textures.grade}
    pre+='uniform sampler2D bakedAO,grade;\n'
    code+=`
     vec2 aouv=vec2((vWorld.x+280.)/920.,(vWorld.z+312.)/495.);
     vec3 atlas=texture2D(bakedAO,aouv).rgb;
     float cavity=atlas.r;
     float groundY=texture2D(grade,(vWorld.xz+vec2(290.5,382.5))/vec2(916.,583.)).r*96.-32.;
     float bottom=1.-smoothstep(.35,3.8,vWorld.y-groundY);
     float shade=mix(.52,1.,cavity);
     outgoingLight*=mix(vec3(.89,.94,1.)*shade,vec3(1.),1.-bottom);
     float lamp=max(0.,atlas.g-atlas.b)*bottom*(.22*evening+.78*dark);
     outgoingLight+=vec3(.69,.41,.16)*lamp*(.19+diffuseColor.rgb)*(.55+.45*max(inverseTransformDirection(normal,viewMatrix).y,0.));
     ${k==='wall'?'outgoingLight*=.87+.13*smoothstep(0.,.45,fract((vWorld.y+.12)/3.55));':''}
     ${k==='grass'?'outgoingLight*=.93+.08*sin(vWorld.x*.51)*sin(vWorld.z*.66)+.13*cos(vWorld.x*.113+vWorld.z*.09);':''}
    `
   }
   if(k==='road'||k==='pave')code+=`
    float grain=sin(vWorld.x*.82+vWorld.z*.39)*cos(vWorld.z*.64-vWorld.x*.43);
    vec3 sight=normalize(cameraPosition-vWorld);
    float sheen=pow(1.-clamp(abs(sight.y),0.,1.),4.);
    outgoingLight=outgoingLight*(1.-wet*(.21+.065*grain))+wet*sheen*mix(vec3(.08,.14,.19),vec3(.21,.105,.044),evening)*(1.-.86*dark);
   `
   if(k==='lit')code='outgoingLight*=.83+.85*dark;'
   if(k==='grass'||k==='roof'||k==='turf')code+='outgoingLight=mix(outgoingLight,vec3(.76,.81,.88)*(1.-dark*.85),frost*.83);'
   s.fragmentShader=pre+s.fragmentShader.replace('#include <opaque_fragment>',code+'\n#include <opaque_fragment>')
  }
 }
 initSky()
}
export function canvasTex(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
const sun=new T.DirectionalLight(0xffedcd,2.18),hemi=new T.HemisphereLight(0xe6f6ff,0xdac4ad,1.94)
export const touch=matchMedia('(pointer:coarse)').matches
export const gpu=renderer.getContext(), ext=gpu.getExtension('WEBGL_debug_renderer_info')
export const soft=ext&&/SwiftShader|llvmpipe/i.test(gpu.getParameter(ext.UNMASKED_RENDERER_WEBGL))
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFShadowMap
export let quality=touch||soft?1:2
export function setQuality(q){
 quality=q
 const n=[1024,2048,4096][q]
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 sun.shadow.mapSize.set(n,n);renderer.shadowMap.needsUpdate=true
 resize()
}
export function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 renderer.setPixelRatio(min(devicePixelRatio*(quality===0?.8:1),[1,1.3,1.8][quality],sqrt([1000000,2200000,4100000][quality]/innerWidth/innerHeight)))
 renderer.setSize(innerWidth,innerHeight,false)
}
function initSky(){
 scene.fog=new T.FogExp2(0xc3e0ef,.00195)
 scene.add(sun,hemi,sun.target)
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-412,right:412,bottom:-342,top:342,near:5,far:1520})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.000073;sun.shadow.normalBias=.084;sun.shadow.radius=1.8
 sun.target.position.set(140,0,-93)
 const sky=new T.Mesh(new T.SphereGeometry(1600,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{
  day:{value:textures.noon},sunset:{value:textures.dusk},dusk:uni.evening,night:uni.dark,
  tm:uni.t,cloud:cloudCover,snow:uni.frost,sunRay:sunRay,valleyFog:{value:scene.fog.color}
 },
 vertexShader:`varying vec3 dir;void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:valleySky
 }))
 sky.renderOrder=20;scene.add(sky);sky.frustumCulled=false
 sky.onBeforeRender=(r,s,c)=>{sky.position.copy(c.position);sky.updateMatrixWorld(true)}
 setQuality(quality);climate(0,0,0)
}
const sunRay={value:V()},cloudCover={value:0}
let groundFog=.0022
export function viewFog(){
 const altitude=max(0,camera.position.y-18)
 scene.fog.density=groundFog*(.18+.82/(1+(altitude/105)**1.75))
}
export function climate(time,weather,season,minutes){
 const hours=Number.isFinite(minutes)?minutes/60:[12,18.5,22][time]
 const offset=[.6,0,-.65,0][season],rise=6.25-offset,set=18.6+offset
 const margin=min(hours-rise,set-hours)
 const dusk=1-smooth(0,2.1,margin),night=1-smooth(-1.25,.24,margin)
 const rain=+(weather===1),snow=+(weather===2),cloud=rain?.85:snow?.24:0
 const arc=PI*(hours-rise)/(set-rise)
 uni.evening.value=dusk;uni.dark.value=night;uni.wet.value=rain
 uni.autumn.value=+(season===1);uni.spring.value=+(season===3);uni.frost.value=snow||+(season===2)
 cloudCover.value=cloud
 hemi.groundColor.set(14997709).lerp(col(14804462),snow).lerp(col(8419733),night)
 hemi.color.set(15069183).lerp(col(16767683),dusk*(1-cloud)).lerp(col(9547227),night)
 hemi.intensity=(1.84-.69*dusk)*(1-.4*night)+cloud*.16+snow*.045
 sun.color.set(16773080).lerp(col(16750677),dusk*(1-cloud)).lerp(col(11455231),night)
 sun.intensity=(2.39+.18*dusk)*(1-.88*night)*(1-cloud)
 sunRay.value.set(cos(arc)*65,21+57*max(0,sin(arc)),33+offset*13).normalize()
 sun.position.copy(sun.target.position).addScaledVector(sunRay.value,760)
 scene.fog.color.set(12702175).lerp(col(15644575),dusk*(1-night*.49)).lerp(col(13226458),cloud).lerp(col(2505047),night)
 groundFog=.0022*(1+rain*1.25+snow*.34+night*.12)
 viewFog()
 renderer.shadowMap.needsUpdate=true
}
// Static geometry is batched by finish. Coordinates are in metres, with the pitch at the origin.
let sectionName='Ground',ranges={}
export function section(name){sectionName=name}
let batches={},xf=[0,0,0,1,0],stack=[]
const A=new T.Vector3(),B=A.clone(),C=A.clone(),normal=A.clone(),tint=new T.Color()
let sy=1
export function vertical(scale,fn){const old=sy;sy*=scale;try{fn()}finally{sy=old}}
export function local(x,y,z,angle,fn){
 stack.push(xf);const [a,b,c,d,e]=xf
 xf=[a+x*d-z*e,y*sy+b,c+x*e+z*d,d*cos(angle)-e*sin(angle),d*sin(angle)+e*cos(angle)]
 fn();xf=stack.pop()
}
export function world(x,y,z){const [a,b,c,d,e]=xf;return [a+x*d-z*e,y*sy+b,c+x*e+z*d]}
export function solid(x,y,z,w,h,d,visible=true){
 const [a,b,c]=world(x,y,z),o={x:a,y:b,z:c,w:w/2,h:h*sy,d:d/2,c:xf[3],s:xf[4]}
 colliders.push(o);if(visible)buildings.push(o)
}
export function hit(o,x,z,pad=.39){let a=x-o.x,b=z-o.z;return abs(a*o.c+b*o.s)<o.w+pad&&abs(-a*o.s+b*o.c)<o.d+pad}
export function quad(a,b,c,d,color,k='flat',u=1,v=1,ao=1){
 let batch=batches[k]??={p:[],n:[],uv:[],i:[],c:[]}
 let j=batch.p.length/3
 let groups=ranges[k]??=[]
 let last=groups[groups.length-1]
 if(!last||last.name!==sectionName){last={name:sectionName,start:j,end:j};groups.push(last)}
 last.end+=4
 A.fromArray(a);B.fromArray(b);C.fromArray(c);normal.crossVectors(B.sub(A),C.sub(A)).normalize()
 tint.set(color)
 const [x,y,z,co,si]=xf
 if(sy!==1){normal.y/=sy;normal.normalize()}
 const nx=normal.x*co-normal.z*si,nz=normal.x*si+normal.z*co
 for(let point of [a,b,c,d]){
  const [px,py,pz]=point
  batch.p.push(x+px*co-pz*si,y+py*sy,z+px*si+pz*co);batch.n.push(nx,normal.y,nz)
  let shade=point===a||point===b?ao:1
  batch.c.push(tint.r*shade,tint.g*shade,tint.b*shade)
 }
 if(Array.isArray(u))batch.uv.push(...u)
 else batch.uv.push(0,0,u,0,u,v,0,v)
 batch.i.push(j,j+1,j+2,j,j+2,j+3)
}
export function box(x,y,z,w,h,d,color,k='flat',ao=.83){
 const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,t=y+h
 let a=[l,y,f],a1=[l,t,f],b0=[r,y,f],b1=[r,t,f],c=[r,y,b],c1=[r,t,b],d0=[l,y,b],d1=[l,t,b]
 quad(a,b0,b1,a1,color,k,w/6,h/6,ao);quad(b0,c,c1,b1,color,k,d/6,h/6,ao)
 quad(c,d0,d1,c1,color,k,w/6,h/6,ao);quad(d0,a,a1,d1,color,k,d/6,h/6,ao)
 quad(a1,b1,c1,d1,color,k,w/6,d/6);quad(d0,c,b0,a,color,k,w/6,d/6)
}
export function rect(x,y,z,w,d,color,k='flat',u=w/5,v=d/5){
 const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2
 quad([l,y,f],[r,y,f],[r,y,b],[l,y,b],color,k,u,v)
}
export function pole(x,y,z,r,h,c,top=r,n=8,k='flat'){
 for(let i=0;i<n;i++){
  let a=i*tau/n,b=(i+1)*tau/n
  let p=t=>[x+cos(t)*r,y,z+sin(t)*r],q=t=>[x+cos(t)*top,y+h,z+sin(t)*top]
  quad(p(b),p(a),q(a),q(b),c,k,1,1,.67)
  if(top>0)quad(q(b),q(a),[x,y+h,z],[x,y+h,z],c,k)
 }
}
export function line(a,b,w,color,k='flat'){
 const [x,y,z]=a,[u,v,t]=b,angle=atan2(t-z,u-x),l=hypot(u-x,t-z)
 local(x,y,z,angle,()=>quad([0,0,w/2],[l,v-y,w/2],[l,v-y,-w/2],[0,0,-w/2],color,k,l/4,w/4))
}
export function wallSign(text,x,y,z,w,h,color='#fbe8a9',bg=null,ink=false){
 const id='s'+Object.keys(mats).length,ratio=w/h
 let map=canvasTex(min(2048,round(156*ratio)),156,(g,W,H)=>{
 if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}
 g.font=ink?'130px Ink, KaiTi, serif':'bold 110px Microsoft YaHei, sans-serif';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
 if(!bg){g.shadowBlur=3;g.shadowOffsetY=4;g.shadowColor='#271912'}
 g.fillText(text,W/2,H*.53,W*.96)
 })
 mats[id]=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.16})
 quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],0xffffff,id)
}
export function bake(){
 const ao=canvasTex(3072,2048,(g,w,h)=>{
  g.fillStyle='white';g.fillRect(0,0,w,h)
  g.setTransform(w/920,0,0,h/495,280*w/920,312*h/495)
  for(let o of buildings){
   g.save();g.translate(o.x,o.z);g.rotate(atan2(o.s,o.c))
   for(let [blur,a] of [[3,.33],[1.3,.54],[.54,.78]]){
    g.filter='blur('+blur*w/920+'px)';g.fillStyle='rgba(0,0,0,'+a+')';g.fillRect(-o.w-.5,-o.d-.5,2*o.w+1,2*o.d+1)
   }
   g.restore()
  }
  for(const chain of boundary){
   g.beginPath()
   for(const [x,z] of chain)g.lineTo(x,z)
   for(const [width,ink] of [[2.5,'#00000026'],[1.05,'#0000004c']]){
    g.lineWidth=width;g.strokeStyle=ink;g.stroke()
   }
  }
  for(let [x,z,r] of treeSpots){
   let d=g.createRadialGradient(x,z,0,x,z,r*1.5);d.addColorStop(0,'#000000a9');d.addColorStop(.58,'#0000004a');d.addColorStop(1,'#00000000')
   g.fillStyle=d;g.fillRect(x-2*r,z-2*r,4*r,4*r)
  }
  // Use two spare channels for pools of light. Red remains the unmodified AO.
  const mask=document.createElement('canvas');mask.width=w;mask.height=h
  const ctx=mask.getContext('2d');ctx.setTransform(g.getTransform())
  for(const [x,z,r] of lampPools){
   const d=ctx.createRadialGradient(x,z,0,x,z,r)
   d.addColorStop(0,'#ffffffbd');d.addColorStop(.42,'#ffffff76');d.addColorStop(1,'#ffffff00')
   ctx.fillStyle=d;ctx.fillRect(x-r,z-r,2*r,2*r)
  }
  g.save();g.resetTransform();g.globalCompositeOperation='multiply'
  ctx.globalCompositeOperation='source-in';ctx.resetTransform();ctx.fillStyle='#ffff00';ctx.fillRect(0,0,w,h)
  g.drawImage(mask,0,0);g.restore();mask.width=mask.height=1
 })
 ao.flipY=false;ao.colorSpace=T.NoColorSpace;textures.bakedAO=ao
 
 for(const [k,b] of Object.entries(batches)){
  const g=new T.BufferGeometry()
  for(let [attr,a,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(attr,new T.Float32BufferAttribute(a,size))
  g.setIndex(b.i)
  addFinish(scene,g,mats[k],k,ranges[k])
 }
 batches={}
}
