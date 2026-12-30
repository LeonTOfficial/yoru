import * as THREE from './vendor/three.module.js';

// Miniature of the pass. Z advances in route metres, X is lateral distance.
// All buffers stay local to the driver, including during long-running sessions.
const period = 360;
const frame = `
uniform float travel, seconds, beam, wet;
uniform vec2 viewport;
uniform sampler2D noiseMap;
const float TAU = 6.28318530718;
float road(float s) {
  return 12.5*sin(s*TAU/360.+.42)+3.6*sin(s*TAU/180.+.14);
}
float slope(float s) {
  return .21816616*cos(s*TAU/360.+.42)+.12566371*cos(s*TAU/180.+.14);
}
float depthAt(float id) { return mod(id-travel+22.,360.)-22.; }
vec3 location(vec3 p) {
  float s=travel+p.z;
  return vec3(road(s)+p.x,p.y,-p.z);
}
float ahead(){return 41.+6.*sin(.23*seconds)+4.*sin(.41*seconds);}
`;
const lighting = `
vec3 veil(vec3 color,vec3 p) {
  float d=distance(p,cameraPosition);
  float nearFog=exp(-max(.0,p.y)*.17);
  float thick=1.-exp(-d*(.0047+.0127*nearFog));
  float pool=exp(-abs(p.y-1.6)*.22)*smoothstep(80.,160.,d);
  vec3 air=mix(vec3(.029,.053,.092),vec3(.113,.173,.238),nearFog);
  air+=vec3(.036,.054,.072)*pool;
  vec3 ray=p-cameraPosition;
  float lateral=ray.x+ray.z*slope(travel+8.);
  float beamFog=exp(-abs(lateral)*4.7/max(1.,d)-abs(ray.y)*13./max(1.,d));
  float lens=(1.-exp(-d*.052))*beamFog*(.29+beam*.71);
  return mix(color,air,thick)+vec3(.18,.24,.31)*lens;
}
float cone(vec3 p) {
  float d=max(.01,-p.z);
  float x=p.x-(road(travel)-1.81)-d*(slope(travel)+.48*(slope(travel+23.)-slope(travel)));
  vec2 aim=vec2(x/(1.9+d*.42),max(.0,p.y-.8)/(1.+d*(.09+.089*beam)));
  return (.57+.43*beam)*exp(-dot(aim,aim))*smoothstep(.2,4.7,d)*
         (1.-smoothstep(12.+beam*17.,36.+beam*52.,d));
}
float lamp(vec3 p) {
  float s=travel-p.z;
  float n=floor((s-25.)/60.+.5);
  vec2 delta=vec2(p.x-road(n*60.+25.)-2.8*cos(n*3.14159265),s-n*60.-25.);
  return exp(-.014*dot(delta,delta));
}
`;
const skyVertex = `
varying vec3 ray;
void main(){
  gl_Position=vec4(position.xy,.99999,1.);
  ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
}
`;
const skyFragment = frame + `
varying vec3 ray;
float ridge(float x,float layer) {
  vec2 st=vec2(x*.28,.315*layer+.16);
  vec3 n=texture2D(noiseMap,st).rgb;
  float fold=texture2D(noiseMap,st*3.).r;
  return .102+.058*layer+.047*sin(x*5.+layer)+.041*sin(x*13.-layer*3.4)
       +.18*(n.r-.5)+.052*(fold-.5)+.009*(n.g-.5);
}
void main() {
  vec3 dir=normalize(ray);
  float x=atan(dir.x,-dir.z),y=dir.y;
  vec2 p=vec2(x,y);
  vec3 grain=texture2D(noiseMap,p*vec2(.41,.94)).rgb;
  float low=exp(-max(.0,y)*6.);
  vec3 sky=mix(vec3(.015,.028,.066),vec3(.21,.325,.437),low);
  sky+=vec3(.24,.067,.004)*low*exp(-3.*pow(abs(x-.31),2.));
  float cloud=.74*grain.x+.26*texture2D(noiseMap,p*vec2(1.7,3.8)).r;
  sky*=.71+.52*cloud;
  float moon=length(dir-normalize(vec3(.628,.374,-1.)));
  sky+=vec3(.43,.64,.98)*(.25*exp(-moon*9.)+.36*exp(-moon*59.)+
                 .83*(1.-smoothstep(.013,.015,moon)))*smoothstep(.21,.56,cloud);
  vec3 c=sky;
  for(int j=2;j>=0;j--){
    float i=float(j);
    float h=ridge(x,i);
    vec2 relief=p*vec2(2.6,1.29)+vec2(.48*grain.r+.65*y,i*.28);
    float rock=texture2D(noiseMap,relief).x;
    float snow=smoothstep(.215,.47,h-1.56*(h-y)+.122*rock);
    vec3 hill=(.36+.36*i)*vec3(.045,.088,.147);
    hill+=vec3(.078,.112,.166)*snow*(.36+.69*rock);
    hill*=.57+.92*rock;
    c=mix(c,hill,smoothstep(-.0015,.0015,h-y));
  }
  c=mix(c,vec3(.149,.227,.31),exp(-max(y,.0)*14.));
  gl_FragColor=vec4(c,1.);
}
`;
const wildVertex = frame + `
attribute vec3 ink;
attribute vec2 spec;
varying vec3 vWorld,vCol;
varying vec2 vUV;
varying float vKind;
void main() {
  vec3 p=position;
  float kind=spec.y;
  if (kind>=7.)p.z+=ahead();
  else if (spec.x>=0.)p.z+=depthAt(spec.x);
  vWorld=location(p);
  vCol=ink;
  vKind=kind;
  vUV=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}
`;
const wildFragment = frame+lighting+`
uniform sampler2D trees;
varying vec3 vWorld,vCol;
varying vec2 vUV;
varying float vKind;
void main(){
  vec3 p=vWorld;
  float d=distance(cameraPosition,p);
  float l=lamp(p), lampFall=max(0.,1.-abs(p.y-2.)*.072);
  float lampStrength=l*(.41+lampFall*.59);
  vec3 c=vCol;
  vec3 hue=vec3(.84,.923,1.);
  if(vKind<1.5){
    float grain=texture2D(noiseMap,vec2(p.x,p.z-travel)*.2+p.y*.038).r;
    if(vKind>.5){
      vec4 tree=texture2D(trees,vUV);
      if(tree.a<.32)discard;
      c*=.23+.98*tree.r;
      grain*=.52;
    }
    c*=vec3(.075,.118,.176)+grain*.19+vec3(.81,.87,.94)*lampStrength*.49+cone(p)*.64;
  }else if(vKind<2.5){
    float s=travel-p.z;
    vec2 metal=texture2D(noiseMap,vec2(.25*s,6.2*p.y)).rg;
    float beamLight=cone(p);
    c*=(.113+1.37*beamLight+lampStrength*.72)*hue;
    c*=.81+.21*metal.r+.21*metal.g;
    float seam=abs(mod(s+4.,8.)-4.);
    c*=.74+.26*smoothstep(.009,.025,seam);
    c+=vec3(.27,.29,.31)*(beamLight+.5*lampStrength)*exp(-abs(p.y-.743)*180.);
  }else if(vKind<3.5){
    c*=.5+2.35*cone(p)+.33*l;
  }else if(vKind<4.5){
    c*=1.53;
  }else if(vKind<7.5){
    c*=.35+.84*cone(p)+.88*lampStrength;
  }else{
    c*=1.45;
  }
  vec3 color=veil(c,p);
  if(vKind>7.5)color+=.33*c;
  gl_FragColor=vec4(color,1.);
}
`;
const flareVertex=frame+`
attribute vec3 ink;
attribute vec2 spec;
varying vec2 vUV;
varying vec3 vCol;
void main(){
  vec3 p=position;
  p.z+=spec.x<0.?ahead():depthAt(spec.x);
  vec4 v=viewMatrix*vec4(location(p),1.);
  v.xy+=(uv-.5)*spec.y;
  v.z+=.19;
  vUV=uv-.5;
  vCol=ink*(1.-smoothstep(49.,174.,-v.z));
  gl_Position=projectionMatrix*v;
}
`;
const flareFragment=`
varying vec2 vUV;
varying vec3 vCol;
void main(){
  float radius=length(vUV);
  float center=exp(-radius*25.)+.36*exp(-radius*7.);
  float streak=.19*exp(-abs(vUV.y)*234.-abs(vUV.x)*10.);
  float aureole=.053*exp(-abs(radius-.101)*41.);
  float energy=(center+streak+aureole)*(1.-smoothstep(.33,.51,radius));
  gl_FragColor=vec4(vCol*energy,1.);
}
`;
const roadVertex=frame+`
varying vec3 vWorld;
varying vec2 vST;
void main(){
  vST=vec2(position.x,position.z+travel);
  vWorld=location(position);
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}
`;
const roadFragment=frame+lighting+`
uniform sampler2D waterView;
varying vec3 vWorld;
varying vec2 vST;
float line(float u,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(u));}
void main(){
  vec3 p=vWorld;
  float s=vST.y,d=max(.01,-p.z);
  float x=vST.x;
  vec2 uv=gl_FragCoord.xy/viewport;
  float aa=.001+.61*fwidth(x);
  float high=cone(p);
  float angle=1.-min(1.,cameraPosition.y/distance(cameraPosition,p));
  float fres=angle*angle; fres=fres*fres*angle;
  // Three spatial scales of exposed aggregate, polished wheel tracks and
  // broad standing water, all in road coordinates rather than screen space.
  vec3 rock=texture2D(noiseMap,vST*vec2(.49,.5)).rgb;
  vec3 salt=texture2D(noiseMap,vST*vec2(.157,.15)+.15).rgb;
  vec3 wash=texture2D(noiseMap,vST*vec2(.069,.05555556)).rgb;
  float coarse=texture2D(noiseMap,vST*vec2(.31,.25555556)+.072).r;
  float stripe=abs(abs(abs(x)-1.82)-.81);
  float track=1.-smoothstep(.05,.41,stripe+.16*(wash.r-.5));
  float water=smoothstep(.22,.91,.93*wet+.68*(wash.r-.5)+.46*(coarse-.5)-.14*track);
  float polish=wet*mix(.28,.99,water);
  float grain=1.+.95*(rock.g-.5)+.56*(salt.g-.5)+.48*(coarse-.5);
  float fall=1.-smoothstep(17.,62.,d);
  float glow=lamp(p);
  float wear=mix(1.,.79+.41*salt.g,fall);
  float yellow=line(abs(x)-.144,.058,aa);
  float white=line(abs(x)-3.77,.066,aa);
  float markings=max(yellow,white);
  vec3 paint=mix(vec3(.69,.736,.774),vec3(1.,.69,.184),yellow);
  vec3 base=vec3(.195,.204,.223)*(.68+.59*wash.x)*grain*(1.-.53*polish);
  base*=1.-.099*track;
  vec3 color=base*(vec3(.069,.106,.161)+high*1.21+glow*vec3(.61,.72,.92));
  color=mix(color,paint*wear*(.14+.72*high+.46*glow),markings*.94);
  // Reproject the matching world from below the road. Fine ripple breakup
  // stays anchored to the material, with a second broad, directional lobe
  // on rougher asphalt. Wetness changes both gloss and reflection footprint.
  vec2 refl=vec2(uv.x,1.-uv.y);
  vec2 warp=(salt.gb-.5)*vec2(.011,.096)+(rock.bg-.5)*vec2(.006,.039);
  warp+=vec2(coarse-.5,wash.r-.5)*vec2(.026,.046);
  warp*=mix(.98,.34,water)*(.15+.85*fall);
  float blur=mix(2.14,.42,water);
  vec3 mirror=textureLod(waterView,clamp(refl+warp,.001,.999),blur).rgb;
  vec3 hazy=textureLod(waterView,clamp(refl+warp*.45,.0,1.),3.8).rgb;
  float attenuation=polish*(.42+.65*fres)*(1.-.57*markings);
  color+=mix(hazy,mirror,.39+.54*water)*attenuation*1.18;
  // A specular streak on rough aggregate persists beyond the mirror lobe.
  float station=floor((s-25.)/60.+.5);
  float gleam=0.;
  for(int i=0;i<2;i++){
    float index=station+float(i);
    float lightAt=index*60.+25.;
    vec2 l=vec2(road(lightAt)+2.8*cos(index*3.14159265),lightAt-travel);
    vec2 axis=l-vec2(cameraPosition.x,0.);
    vec2 along=vec2(p.x-cameraPosition.x,d);
    float delta=abs(along.x*axis.y-along.y*axis.x)/max(.1,length(axis));
    float size=.076+.017*d;
    float narrow=exp(-delta/size);
    float footprint=exp(-abs(d-l.y*cameraPosition.y/(cameraPosition.y+6.6))/(2.2+d*.68));
    gleam+=(narrow+.16*exp(-delta/(size*4.)))*footprint*smoothstep(.0,3.,l.y);
  }
  color+=gleam*wet*(.21+1.12*salt.g)*vec3(.54,.693,.831);
  float stud=line(mod(s+4.,8.)-4.,.052,.014+.52*fwidth(s))*line(x,.048,aa);
  color+=stud*vec3(1.,.81,.38)*fall*high;
  gl_FragColor=vec4(veil(color,p),1.);
}
`;

function makeRandom() {
  let seed = 44953;
  return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
}

function aggregate(rand) {
  const size=512, count=size*size;
  const bytes=new Uint8Array(count*4), heights=new Float32Array(count);
  for(let n=4,gain=.63; n<=size; n*=2,gain*=.68) {
    const field=Float32Array.from({length:n*n},()=>rand()-.5);
    for(let i=0;i<size;i++){
      const y=i*n/size, lo=Math.floor(y)*n, hi=(Math.floor(y)+1)%n*n;
      let v=y%1; v=v*v*(3-2*v);
      for(let j=0;j<size;j++){
        const x=j*n/size, a=Math.floor(x), b=(a+1)%n;
        let u=x%1; u=u*u*(3-2*u);
        const first=field[lo+a]*(1-u)+field[lo+b]*u;
        const second=field[hi+a]*(1-u)+field[hi+b]*u;
        heights[i*size+j]+=gain*(first+(second-first)*v);
      }
    }
  }
  for(let i=0;i<count;i++){
    bytes[4*i]=Math.max(0,Math.min(255,128+heights[i]*255));
    bytes[4*i+1]=rand()*255;
    bytes[4*i+2]=rand()*255;
    bytes[4*i+3]=255;
  }
  const texture=new THREE.DataTexture(bytes,size,size);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.generateMipmaps=true;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.magFilter=THREE.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}

// Branches are traced once per species. Staggered boughs and detached
// needles remain readable against the light near the crest.
function groveAtlas(rand) {
  const el=document.createElement('canvas');
  el.width=1024; el.height=768;
  const cx=el.getContext('2d');
  for(let t=0;t<4;t++){
    cx.save();
    cx.translate(128+t*256,766);
    cx.fillStyle='#958467';
    cx.beginPath();cx.moveTo(-7,1);cx.lineTo(-2,-728);cx.lineTo(3,-738);cx.lineTo(7,1);cx.fill();
    const length=[.83,.94,.74,1][t];
    for(let j=0;j<175;j++){
      const f=rand(),side=rand()<.5?-1:1;
      const origin=-(731-(t%2?595:491)*f);
      const run=side*(5+107*length*Math.pow(f,.74))*(.36+.66*rand());
      const drop=rand()*34+22*f-18;
      const value=~~(65+128*rand());
      cx.fillStyle='rgb('+value+','+value+','+value+')';
      cx.beginPath();
      for(let k=0;k<23;k++){
        const v=rand(),x=run*v,y=origin+v*drop+Math.sin(v*Math.PI)*9;
        const w=side*(3+rand()*19),h=5+rand()*22;
        cx.moveTo(x,y+5);cx.lineTo(x+w,y-h);cx.lineTo(x+w*.39,y-4);
        cx.lineTo(x-w*.26,y-h*.79);cx.lineTo(x-w*.33,y+3);
      }
      cx.moveTo(0,origin);cx.lineTo(run,origin+drop);cx.lineTo(0,origin+5);
      cx.fill();
    }
    cx.restore();
  }
  const texture=new THREE.CanvasTexture(el);
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  return texture;
}

function builder() {
  const pos=[],uv=[],ink=[],spec=[],indices=[];
  function quad(a,b,c,d,col,root,kind,span=[0,1]){
    const i=pos.length/3;
    indices.push(i,i+1,i+2,i,i+2,i+3);
    pos.push(...a,...b,...c,...d);
    uv.push(span[0],0, span[1],0, span[1],1,span[0],1);
    for(let k=0;k<4;k++){
      ink.push(...col);
      spec.push(root,kind);
    }
  }
  function box(root,x,y,z,w,h,d,color,kind){
    const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,f=z-d*.5,a=z+d*.5;
    const dark=color.map(v=>v*.59);
    quad([l,b,f],[r,b,f],[r,t,f],[l,t,f],color,root,kind);
    quad([l,b,a],[r,b,a],[r,t,a],[l,t,a],dark,root,kind);
    quad([l,b,f],[l,b,a],[l,t,a],[l,t,f],dark,root,kind);
    quad([r,b,f],[r,b,a],[r,t,a],[r,t,f],dark,root,kind);
    quad([l,t,f],[r,t,f],[r,t,a],[l,t,a],color,root,kind);
    quad([l,b,f],[r,b,f],[r,b,a],[l,b,a],dark,root,kind);
  }
  function mesh(mat){
    const buf=new THREE.BufferGeometry();
    for(const [name,data,size] of [['position',pos,3],['uv',uv,2],['ink',ink,3],['spec',spec,2]])
      buf.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    buf.setIndex(indices);
    const obj=new THREE.Mesh(buf,mat);
    obj.frustumCulled=false;
    return obj;
  }
  return {quad,box,mesh};
}

function landscape(world,glow,pavement,rand) {
  function halo(root,x,y,z,color,diameter){
    const p=[x,y,z];glow.quad(p,p,p,p,color,root,diameter);
  }
  function sweep(b,x1,y1,x2,y2,col,material){
    for(let z=-12;z<328;z+=2) b.quad([x1,y1,z],[x2,y2,z],[x2,y2,z+2],[x1,y1,z+2],col,-1,material);
  }
  sweep(pavement,-4.52,0,4.52,0,[1,1,1],0);
  for(const k of [-1,1]){
    sweep(world,k*4.52,0,k*7,.04,[.114,.149,.106],0);
    sweep(world,k*7,.04,k*18,k<0?5:-.72,[.071,.127,.109],0);
    sweep(world,k*18,k<0?5:-.72,k*42,k<0?11:-4,[.044,.097,.083],0);
    const profile=[[4.41,.462,.32],[4.32,.483,.72],[4.32,.537,.87],[4.39,.591,.36],[4.39,.63,.54],[4.32,.69,.89],[4.32,.756,.94],[4.42,.774,.72]];
    for(let j=1;j<profile.length;j++){
      const [x,y,t]=profile[j-1];
      sweep(world,k*x,y,k*profile[j][0],profile[j][1],[t*.49,t*.55,t*.62],2);
    }
    for(let s=0;s<period;s+=4){
      world.box(s,4.49*k,.36,0,.148,.71,.146,[.41,.46,.53],2);
      if(s%12)continue;
      world.box(s,k*4.38,.797,0,.192,.094,.084,[.059,.063,.071],2);
      const reflector=k<0?[.97,.99,1]:[1,.51,.133];
      world.box(s,k*4.38,.81,-.044,.143,.044,.01,reflector,3);
      halo(s,k*4.38,.81,-.06,reflector.map(v=>v*.33),.81);
    }
    for(let row=0;row<3;row++){
      const n=[92,96,98][row];
      for(let j=0;j<n;j++){
        const s=(j+rand()*.77)*period/n;
        const valley=k>0 ? Math.max(0,Math.min(1,1.43*(.52+Math.sin(s*Math.PI/90+.92)))) : 0;
        const x=k*([6.7,12.,22.][row]+rand()*[3.9,8.,14.][row]);
        const bottom=row===0?-.92:k<0?row*3.1-2:-row*1.72;
        const h=(10.9+rand()*14.1+row*2.9)*(1-valley*(.91-.17*row));
        const w=(.17+.115*rand())*h*(1+.39*valley);
        const tint=(.7+.61*rand())*(1.-row*.11);
        const col=[.125*tint,.204*tint,.177*tint];
        const tile=Math.floor(rand()*4);
        const range=[tile*.25+.002,(tile+1)*.25-.002];
        for(let l=0;l<(row===0?2:1);l++){
          const a=.49*(rand()-.5)+l*1.52;
          let dx=w*Math.cos(a),dz=w*Math.sin(a);
          world.quad([x-dx,bottom,-dz],[x+dx,bottom,dz],[x+dx,bottom+h,dz],[x-dx,bottom+h,-dz],col,s,1,range);
        }
      }
    }
    // Low, irregular clumps at the toe of the bank catch passing light.
    for(let i=0;i<164;i++){
      const s=rand()*period;
      const x=k*(5.2+rand()*1.9);
      const h=.58+1.44*rand();
      const w=.43+h*.34;
      const tile=Math.floor(rand()*4);
      const green=.17+.17*rand();
      world.quad([x-w,-.45,0],[x+w,-.45,.42],[x+w,h,.42],[x-w,h,0],
        [green*.81,green,green*.59],s,1,[tile*.25+.002,(tile+1)*.25-.002]);
    }
  }
  for(let s=25,n=0;s<period;s+=60,n++){
    const side=n%2?-1:1;
    const metal=[.28,.306,.348];
    world.box(s,side*4.89,3.37,0,.117,6.74,.122,metal,2);
    world.box(s,side*3.835,6.71,0,2.18,.084,.085,metal,2);
    world.box(s,side*2.8,6.7,0,1.08,.114,.34,[.41,.48,.53],2);
    world.box(s,side*2.8,6.62,0,.952,.067,.312,[1.34,1.5,1.56],4);
    halo(s,side*2.8,6.59,0,[.72,.858,1.03],10.9);
  }
  // Lead car, visible directly and from the lower camera.
  const body=[.139,.183,.201],dark=[.027,.036,.047];
  world.box(-1,-1.82,.54,1.91,1.82,.69,4.29,body,7);
  world.box(-1,-1.82,1.,2.,1.61,.39,2.31,dark,7);
  world.box(-1,-1.82,1.21,2.24,1.55,.062,2.,body,7);
  world.box(-1,-1.82,.63,-.232,1.75,.22,.034,dark,7);
  world.box(-1,-1.82,.51,-.265,.42,.122,.017,[.62,.63,.57],7);
  for(const k of [-1,1]){
    const x=-1.82+.641*k;
    world.box(-1,x,.34,.52,.248,.68,.67,dark,7);
    world.box(-1,x,.673,-.266,.451,.082,.021,[1.3,.046,.006],8);
    halo(-1,x,.68,-.277,[1.16,.071,.013],4.78);
  }
}

export function mountRoad(canvas) {
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  const reflection=new THREE.WebGLRenderTarget(1,1,{minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true});
  const rand=makeRandom();
  const noise=aggregate(rand),trees=groveAtlas(rand);
  const fields={
    travel:{value:0},seconds:{value:0},wet:{value:.92},beam:{value:1},
    viewport:{value:new THREE.Vector2()},noiseMap:{value:noise},trees:{value:trees},waterView:{value:reflection.texture}
  };
  const shader=(vertexShader,fragmentShader,extra={})=>new THREE.ShaderMaterial({
    uniforms:fields,vertexShader,fragmentShader,side:THREE.DoubleSide,...extra
  });
  const scene=new THREE.Scene(),surface=new THREE.Scene();
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),shader(skyVertex,skyFragment,{depthTest:false,depthWrite:false}));
  sky.frustumCulled=false;sky.renderOrder=-2;
  const world=builder(),glow=builder(),pavement=builder();
  landscape(world,glow,pavement,rand);
  const landscapeMesh=world.mesh(shader(wildVertex,wildFragment));
  const glows=glow.mesh(shader(flareVertex,flareFragment,{
    transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,forceSinglePass:true,
  }));
  scene.add(sky,landscapeMesh,glows);
  surface.add(pavement.mesh(shader(roadVertex,roadFragment)));
  renderer.autoClear=false;
  const camera=new THREE.PerspectiveCamera(54,1,.047,420);
  const mirror=camera.clone();
  let active=true,visible=false,disposed=false,handle=0,stamp=0,drag=null;
  let pan=0,tilt=0,beam=1,wet=.92;
  let width=0,height=0,pixelRatio=0;
  let duration=0;
  const bound=(x,min,max)=>Math.max(min,Math.min(max,x));
  function draw(dt){
    if(!width||!height)return;
    const s=fields.travel.value=(duration*17.)%period;
    fields.seconds.value=duration;
    const follow=(a,b)=>a+(b-a)*(active?1-Math.exp(-dt*7.):1);
    fields.beam.value=follow(fields.beam.value,beam);
    fields.wet.value=follow(fields.wet.value,wet);
    const path=z=>12.5*Math.sin(z*2*Math.PI/360+.42)+3.6*Math.sin(z*2*Math.PI/180+.14);
    const x=path(s)-1.81+1.33*pan;
    const h=1.285+.97*tilt;
    const yaw=Math.atan((path(s+14.)-path(s))/14.)+.325*pan;
    const pitch=-.07-.058*tilt;
    camera.position.set(x,h,0);
    camera.rotation.set(pitch,-yaw,0,'YXZ');
    mirror.position.set(x,-h,0);
    mirror.rotation.set(-pitch,-yaw,0,'YXZ');
    if(fields.wet.value>.001){
      renderer.setRenderTarget(reflection);
      renderer.clear();
      renderer.render(scene,mirror);
      renderer.setRenderTarget(null);
    }
    renderer.clear();
    renderer.render(scene,camera);
    renderer.render(surface,camera);
  }
  function tick(now){
    handle=0;
    if(disposed||!visible||document.hidden)return;
    const dt=stamp?bound((now-stamp)*.001,0,.075):0;
    stamp=now;
    if(active)duration+=dt;
    draw(dt);
    if(active)request();
  }
  function request(){
    if(!disposed&&visible&&!document.hidden&&!handle)handle=requestAnimationFrame(tick);
  }
  function suspend(){
    cancelAnimationFrame(handle);handle=0;stamp=0;
  }
  function visibility(){if(!visible||document.hidden)suspend();else request();}
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(1760000/(w*h)));
    if(w===width&&h===height&&ratio===pixelRatio)return;
    width=w;height=h;pixelRatio=ratio;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w,h,false);
    renderer.getDrawingBufferSize(fields.viewport.value);
    reflection.setSize(Math.ceil(w*ratio*.696),Math.ceil(h*ratio*.696));
    for(const cam of [camera,mirror]){
      cam.aspect=w/h;
      cam.fov=bound(2*Math.atan(.945/(w/h))*180/Math.PI,38,77);
      cam.updateProjectionMatrix();
    }
    request();
  }
  const observe=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility();});
  const sizeWatch=new ResizeObserver(resize);
  const oldTouch=canvas.style.touchAction;
  canvas.style.touchAction='pan-y';
  const events=new AbortController();
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:events.signal});
  listen(document,'visibilitychange',visibility);
  listen(window,'resize',resize);
  listen(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,pan,tilt,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
  });
  listen(canvas,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    pan=bound(drag.pan-(e.clientX-drag.x)*2.1/width,-1,1);
    tilt=bound(drag.tilt-(e.clientY-drag.y)*1.3/height,-1,1);
    request();
  });
  listen(canvas,'lostpointercapture',()=>{drag=null;});
  listen(canvas,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    switch(e.key){
      case 'ArrowLeft': pan=Math.max(-1,pan-.12); break;
      case 'ArrowRight': pan=Math.min(1,pan+.12); break;
      case 'ArrowUp': tilt=Math.min(1,tilt+.14); break;
      case 'ArrowDown': tilt=Math.max(-1,tilt-.14); break;
      case 'Home': pan=tilt=0; break;
      default: return;
    }
    e.preventDefault();request();
  });
  listen(canvas,'webglcontextrestored',()=>{request();});
  observe.observe(canvas);
  sizeWatch.observe(canvas);
  resize();
  return {
    setWetness(value){if(Number.isFinite(value))wet=bound(value,0,1);request();},
    setBeam(value){beam=Number(Boolean(value));request();},
    setPlaying(value){active=Boolean(value);suspend();request();},
    dispose(){
      if(disposed)return;
      disposed=true;suspend();events.abort();sizeWatch.disconnect();observe.disconnect();
      canvas.style.touchAction=oldTouch;
      for(const obj of [...scene.children,...surface.children]){
        obj.geometry.dispose();
        obj.material.dispose();
      }
      trees.dispose();noise.dispose();reflection.dispose();renderer.dispose();
    }
  };
}
