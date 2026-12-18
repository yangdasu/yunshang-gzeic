import * as T from 'three'
import {scene,camera,renderer,uni,mats,textures,V,col,clamp,smooth,lerp,rand,pick,sin,cos,sqrt,PI,abs,min,max,hypot,atan2,round,floor,tau,quad,box,pole,local,world,solid,hit,line,rect,wallSign,canvasTex,colliders,buildings,treeSpots,roads} from './engine.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {ground,path} from './site.js'
import {quality} from './engine.js'
export const banks=[
 [[174,-38],[178,-42],[184,-41],[193,-38],[204,-26],[209,-18],[210,-10],[207,-7],[178,-7],[174,-10],[173,-26]],
 [[176,8],[180,6],[218,6],[224,8],[227,13],[226,22],[222,28],[205,35],[188,41],[179,44],[174,41],[173,17]]
]
export const walks=[
 [[189.6,-22.8],[185,-30],[183,-35],[179,-39],[176,-43]],
 [[189.6,-22.8],[199,-20],[204,-14],[210,-13]],
 [[189.6,-22.8],[183,-16],[178,-8],[177,-4]],
 [[196.5,27.5],[190,28],[189,21],[185,18],[184,10],[178,5],[177,2]],
 [[196.5,27.5],[202,24],[207,16],[214,12],[217,6],[218,3]],
 [[196.5,27.5],[198,34],[192,39],[181,45],[178,46]]
]
let reflector,flag,flagPos,cloth
export function animateDetails(t){
 if(!flag)return
 reflector.visible=quality>0&&hypot(camera.position.x-188,camera.position.z)<102&&camera.position.y<120
 const a=flagPos.array
 for(let i=0;i<a.length;i+=3){
  let u=cloth[i],v=cloth[i+1]
  a[i+2]=u*(.065*sin(4.2*u-5*t+v*.7)+.12*sin(1.47*u-3*t))
  a[i+1]=v-.21*u+.056*u*sin(1.4*u-3*t+v*.3)
  a[i]=u*.945
 }
 flagPos.needsUpdate=true
}
export function pond(){
 const shader={...Reflector.ReflectorShader}
 shader.vertexShader=shader.vertexShader.replace('varying vec4 vUv;', 'varying vec4 vUv; varying vec2 surface;').replace('vUv =','surface = position.xy; vUv =')
 shader.fragmentShader=`varying vec4 vUv; varying vec2 surface; uniform sampler2D tDiffuse;uniform float t,dark,evening,wet;
 void main(){
 vec2 p=surface;vec2 uv=vUv.xy/vUv.w;
 float a=sin(p.x*2.2+sin(6.*p.y)+t*1.5)*.0019+sin(3.8*p.y+t*.7)*.001;
 float b=sin(p.y*7.+sin(p.x*5.+t)+t*.9)*.003+sin(4.2*p.x+p.y*15.+t)*.0012;
 vec3 eye=normalize(cameraPosition-vec3(188.+p.x,-6.05,-p.y));
 float glancing=pow(1.-clamp(abs(eye.y),0.,1.),3.);
 vec2 drift=vec2(a,b)*(.68+.74*wet);
 vec3 c=texture2D(tDiffuse,clamp(uv+drift,vec2(.002),vec2(.998))).rgb;
 float depth=.5+.24*sin(.26*p.x+.13*p.y)+.24*cos(.31*p.y-.05*p.x);
 vec3 body=mix(vec3(.018,.115,.103),vec3(.058,.223,.171),depth)*(1.-.84*dark);
 vec3 water=mix(body,c*vec3(.79,.92,.9),.43+.4*glancing);
 vec3 normal=normalize(vec3(a*21.,1.,b*16.));
 vec3 light=normalize(mix(vec3(.49,.8,.64),vec3(.7,.39,.5),evening));
 float shine=pow(max(0.,dot(normal,normalize(light+eye))),140.);
 water+=mix(vec3(.8,.96,1.),vec3(1.,.52,.23),evening)*shine*(1.-.91*dark)*(1.-wet*.76);
 gl_FragColor=vec4(water,1.);
 #include <colorspace_fragment>
 }`
 const shapes=banks.map(bank=>new T.Shape(bank.map(([x,z])=>new T.Vector2(x-188,-z))))
 const surface=new T.ShapeGeometry(shapes)
 reflector=new Reflector(surface,{textureWidth:840,textureHeight:600,clipBias:.003,multisample:0,shader})
 Object.assign(reflector.material.uniforms,uni)
 reflector.rotation.x=-PI/2;reflector.position.set(188,-6.05,0);scene.add(reflector)
 local(0,-4.64,0,0,()=>{
 for(const bank of banks){
  const points=bank.map(([x,z])=>new T.Vector2(x,z))
  for(let [a,b,c] of T.ShapeUtils.triangulateShape(points,[])){
   const p=i=>[bank[i][0],-1.435,bank[i][1]]
   quad(p(a),p(c),p(b),p(b),0x428879)
  }
  for(let i=0;i<bank.length;i++){
   let [x,z]=bank[i],[a,b]=bank[(i+1)%bank.length],l=hypot(x-a,z-b)
   local((x+a)/2,0,(z+b)/2,atan2(b-z,a-x),()=>{
    box(0,-1.91,0,l+.16,2.21,.52,0x969388,'wall')
    box(0,.29,0,l+.18,.094,.69,0xe4dcd0)
    box(0,-1.47,0,l+.08,.27,.54,0x596d62)
    box(0,.215,0,l+.17,.074,.612,0x726f61)
    for(let row=0;row<4;row++){
     const y=-1.24+row*.36
     box(0,y,0,l,.014,.532,0x75786f)
     for(let q=.38+(row%2)*.62;q<l;q+=1.24)box(q-l/2,y,0,.014,.36,.53,0x77786e)
    }
    for(let j=.3;j<l;j+=1.6)box(j-l/2,.38,0,.026,.01,.69,0x929693)
   })
  }
 }
 })
 path([[170,-43],[170,45],[178,46],[197,40],[218,32],[229,24],[230,12],[220,3],[202,2]],2.7,'pave',0xe0d6c5,.16)
 path([[170,-39],[178,-44],[192,-41],[206,-28],[214,-14],[214,2]],2.8,'pave',0xede7dc,.16)
 local(0,-4.64,0,0,()=>{
 for(const bridge of walks)for(let i=1;i<bridge.length;i++){
  const [x,z]=bridge[i-1],[u,v]=bridge[i],angle=atan2(v-z,u-x),l=hypot(u-x,v-z)
  local((x+u)/2,0,(z+v)/2,angle,()=>{
   let c=0xb7beb8
   for(let j=-l/2+.5;j<l/2;j+=4.25)for(let s of [-1,1])pole(j,-1.87,.86*s,.24,2.25,0x938c7a,.28,8)
   box(0,.355,0,l+.85,.205,2.52,0xe8e1d5,'wall')
   // Keep the entry to the pavilion clear and give the stone deck a joint pattern.
   for(let j=-l/2+(i===1?3.92:.56);j<l/2-.35;j+=.91)box(j,.561,0,.017,.006,2.29,0xaba99e)
   for(let s of [-1,1]){
    let start=-l/2+(i===1?3.27:.45),end=l/2-.38
    let w=end-start,x0=(end+start)/2
    if(w<.1)continue
    box(x0,.56,s*1.18,w,.17,.13,c)
    const n=Math.ceil(w/.37)
    for(let j=0;j<n;j++)box(lerp(start,end,(j+.5)/n),.73,s*1.18,.078,.57,.085,c)
    box(x0,1.28,s*1.18,w,.13,.16,c)
    box(x0,1.406,s*1.18,w,.042,.192,0xdedbcf)
    box(x0,.299,s*1.19,w,.094,.145,0x969b93)
    for(let j=0;j<=Math.ceil(w/1.7);j++){
     let x=lerp(start,end,j/Math.ceil(w/1.7))
     box(x,.5,s*1.18,.2,.97,.2,c)
     box(x,.56,s*1.18,.267,.21,.267,0xa9aea8)
     box(x,1.444,s*1.18,.268,.062,.268,0xe3e0d5)
     pole(x,1.46,s*1.18,.126,.16,c,.045,6)
    }
   }
  })
 }
 
 })
 // Campus flag at the west end of the track.
 const fx=-87.5,fz=4
 for(let i=0;i<3;i++)box(fx,i*.15,fz,3.6-i*.51,.17,6-i*.6,0xc1c1b9)
 pole(fx,.38,fz,.124,16.64,0xe1dfdc,.073)
 const flagTex=canvasTex(600,400,(g,w,h)=>{
  g.fillStyle='#e41b13';g.fillRect(0,0,w,h)
  g.fillStyle='#ffe64c'
  for(let [x,y,r] of [[100,100,60],[200,40,20],[240,80,20],[240,140,20],[200,180,20]]){
   g.beginPath()
   for(let i=0;i<10;i++){
    let a=i*PI/5+(x===100?-PI/2:atan2(100-y,100-x)),d=i%2?r*.382:r;g.lineTo(x+cos(a)*d,y+sin(a)*d)
   }
   g.closePath();g.fill()
  }
 })
 const geo=new T.PlaneGeometry(4.2,2.8,32,12).translate(2.1,-1.4,0)
 flag=new T.Mesh(geo,new T.MeshBasicMaterial({map:flagTex,side:T.DoubleSide}))
 flag.name="Flag";flag.rotation.y=1.32;flag.position.set(fx,16.88,fz);scene.add(flag);flagPos=geo.attributes.position;cloth=flagPos.array.slice()
 // Fine wire netting around the court with gaps for the paths.
 const fence=canvasTex(128,128,g=>{g.strokeStyle='#224f4b';g.lineWidth=2.4;g.beginPath();g.moveTo(64,0);g.lineTo(128,64);g.lineTo(64,128);g.lineTo(0,64);g.closePath();g.stroke()})
 fence.wrapS=fence.wrapT=T.RepeatWrapping
 mats.net=new T.MeshBasicMaterial({map:fence,side:T.DoubleSide,transparent:true,opacity:.65,depthWrite:false})
 for(let [x1,x2,z] of [[-84,-67,-53.61],[-53,21,-53.61],[29,81,-53.61],[-144,-124,-53.61],[-112,-99,-53.61],[-84,-6,54],[5,80,54]]){
  local(0,x1< -90?1.87:0,0,0,()=>{
  let n=Math.ceil((x2-x1)/3.6),l=x2-x1
  quad([x1,.46,z],[x2,.46,z],[x2,3.13,z],[x1,3.13,z],0xffffff,'net',l*4,11)
  box((x1+x2)/2,.1,z,l,.35,.34,0x8e9997,'wall');box((x1+x2)/2,3.12,z,l,.064,.08,0x205854)
  for(let i=0;i<=n;i++)box(lerp(x1,x2,i/n),.18,z,.083,3.06,.083,0x175651)
  solid((x1+x2)/2,0,z,l,3.12,.24,false)
  })
 }
 for(let j=0;j<320;j++){
  const x=rand(173,213),z=pick([-5.5,4.75])+rand(-.32,.32)
  if(abs(x-177)<2.35||abs(x-170)<2||x>200&&z<0||x>208)continue
  for(let k=0;k<3;k++){
   const a=k*PI/3,r=rand(.26,.62),u=r*cos(a),v=r*sin(a)
   quad([x-u,-4.56,z-v],[x+u,-4.56,z+v],[x+u,r*1.61-4.56,z+v],[x-u,r*1.61-4.56,z-v],j%3?0xdce74a:0xff6574,'leaf1',1,1,.65)
  }
 }
}
