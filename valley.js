// Sky and surface palette adapted from yunshang-guicai v0.1.8 (38b5758b).
// Keep the actual Kaili ridge geometry and distance fog behind the campus.
export const valleySky=`varying vec3 dir;uniform sampler2D day,sunset;uniform float dusk,tm,night,cloud;uniform vec3 valleyFog,sunRay;uniform float snow;
  void main(){
   vec3 d=normalize(dir);
   vec2 uv=vec2(atan(d.z,d.x)/6.283185+.5+tm*.00008,asin(clamp(d.y,-1.,1.))/3.141593+.5);
   vec2 dx=dFdx(uv),dy=dFdy(uv);
   dx.x-=round(dx.x);dy.x-=round(dy.x);
   vec2 cirrus=vec2(uv.x+.21,max(.001,(uv.y-.5)*2.));
   vec3 a=textureGrad(day,cirrus,dx*vec2(1.,2.),dy*vec2(1.,2.)).rgb;
   vec3 b=textureGrad(sunset,uv,dx,dy).rgb;
   float sun=max(dot(d,sunRay),0.);
   vec3 blue=a*vec3(.91,.959,1.035);
   vec3 peach=mix(b*vec3(.99,.57,.55),a*vec3(.84,.53,.48),.48)+vec3(.38,.105,.045)*pow(1.-max(0.,d.y),3.);
   vec3 c=mix(blue,peach,dusk);
   c+=vec3(1.,.705,.407)*(.26*pow(sun,17.)+.46*pow(sun,93.)+1.22*pow(sun,1200.))*(1.-cloud);
   c+=vec3(1.,.85,.6)*smoothstep(.9998,.99996,sun)*(1.-cloud);
   vec3 haze=mix(vec3(.626,.738,.836),vec3(.934,.511,.332),dusk);
   c=mix(c,haze,.74*(1.-smoothstep(-.03,.21,d.y)));
   float gray=dot(c,vec3(.24,.66,.1));
   c=mix(c,vec3(.63,.68,.76)*(.49+.63*gray),cloud*.85);
   vec3 nightSky=vec3(.006,.012,.045)+vec3(.028,.04,.074)*(1.-smoothstep(.0,.44,d.y));
   vec2 cell=uv*vec2(880.,440.);
   float star=fract(sin(dot(floor(cell),vec2(17.12,25.17)))*3472.);
   float moon=length(d-normalize(vec3(.71,.48,-.51)));
   nightSky+=(1.-cloud)*smoothstep(.15,.32,d.y)*(.52*step(.985,star)*(1.-smoothstep(.02,.26,length(fract(cell)-.5)))+vec3(.92,.9,.74)*(1.-smoothstep(.023,.026,moon)+.25*exp(-moon*19.)));
   c=mix(c,nightSky+c*.023,night);
   c=mix(valleyFog,c,smoothstep(-.13,.034,d.y)*.34+.66);
   c=mix(c,valleyFog,smoothstep(160.,430.,cameraPosition.y)*(1.-smoothstep(-.12,.08,d.y)));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
export function surfaceShader(k,s,textures){
 if(!['road','grass','pave','wall'].includes(k))return
 const grass=k==='grass',pave=k==='pave',wall=k==='wall'
 const detail=grass?textures.grassNormal:textures.slabNormal
 s.uniforms.detailMap={value:detail}
 s.uniforms.cement={value:textures.wall}
 const albedo={
  grass:`
   vec3 turf=texture2D(map,groundUV/5.).rgb;
   float coarse=texture2D(map,groundUV/32.).g;
   vec3 lawn=turf*vec3(.555,.88,.79)*(.73+coarse*1.39);
   lawn*=vec3(1.13,1.13,.95);
   lawn=mix(lawn,vec3(.27,.45,.18)*(.84+coarse),smoothstep(115.,425.,cameraPosition.y));
   diffuseColor.rgb=lawn*mix(vec3(1.),vec3(.94,.69,.47),autumn);
   diffuseColor.rgb*=mix(vec3(1.),vec3(1.06,1.22,.94),spring);`,
  road:`
   vec2 asphaltUV=groundUV/6.;
   vec3 asphalt=texture2D(map,asphaltUV).rgb;
   vec3 aggregate=texture2D(map,mat2(.83,.58,-.58,.83)*asphaltUV*.84+.59).rgb;
   float patchiness=smoothstep(.06,.26,texture2D(cement,groundUV/30.).g);
   diffuseColor.rgb=mix(asphalt,aggregate,.19+.59*patchiness)*vec3(.9,.98,1.06);
   diffuseColor.rgb*=clamp(vColor.rgb*3.18,.70,1.27);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.63,.70,.77),frost*.32);`,
  pave:`
   vec3 pat=texture2D(map,groundUV/4.).rgb;
   float tile=fract(sin(dot(floor(groundUV*2.),vec2(12.94,7.58)))*3734.5);
   float cementGrain=texture2D(cement,groundUV*.18).r;
   float contrast=(pat.r-.671)*1.23+(cementGrain-.18)*.33;
   vec3 dry=vec3(.561,.523,.475)*(.953+.091*tile+contrast);
   vec3 ice=vec3(.748,.794,.855)*(.99+1.24*(pat.g-.79)+.32*contrast);
   diffuseColor.rgb=mix(dry,ice,frost)*clamp(vColor.rgb*1.36,.45,1.25);`,
  wall:`
   vec3 face=abs(inverseTransformDirection(normal,viewMatrix));
   vec2 uv=face.y>.75?groundUV:vec2(face.x>face.z?vWorld.z:vWorld.x,vWorld.y);
   float grit=texture2D(map,uv*.42).r;
   diffuseColor.rgb=vColor.rgb*(.76+1.26*grit);
   if(face.y<.15){
    vec2 grid=uv*vec2(1.65,3.3);
    vec2 aa=max(fwidth(grid),vec2(.0001));
    vec2 edge=.5-abs(fract(grid)-.5);
    vec2 line=(1.-smoothstep(.013-.4*aa,.013+.55*aa,edge))*(1.-smoothstep(.08,.48,aa));
    diffuseColor.rgb*=1.-.14*max(line.x,line.y);
   }`
 }
 s.fragmentShader='uniform sampler2D detailMap,cement;\n'+s.fragmentShader
 .replace('#include <map_fragment>','')
 .replace('#include <normal_fragment_maps>',`
   vec2 groundUV=vWorld.xz;
   ${albedo[k]}
   ${wall?'':`vec2 grainN=texture2D(detailMap,groundUV/${grass?'5.':'4.5'}).rg-.5;
   normal=normalize(normal+mat3(viewMatrix)*vec3(grainN.x,0.,grainN.y)*${grass?'.52':pave?'.21':'.29'});`}
 `)
}
