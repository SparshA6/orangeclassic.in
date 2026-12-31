// Made by tools/add-room.mjs from HOC_Room_302_Complete.zip. Do not edit by hand.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
export async function mount(host,H={}){
const $=i=>host.querySelector('[data-r="'+i+'"]'),canvas=$('c'),stage=$('stage');
const fail=t=>{$('load').style.opacity=1;$('load').hidden=false;$('load').style.display='grid';$('msg').textContent=t;$('bar').hidden=true};
// Room coordinates: x = TV wall to bed wall, y = entrance to balcony, z = up. three.js uses (x, z, -y).
const V=(x,y,z)=>new THREE.Vector3(x,z,-y);
const VIEWS={entry:['Entrance',[.62,.32,1.48],[1.95,3.6,1.0]],bed:['Bed',[.55,3.42,1.45],[3.1,1.6,.72]],window:['Window side',[.95,1.0,1.48],[1.65,4.6,1.1]],mirror:['Mirror wall',[2.45,3.62,1.45],[.05,2.9,1.15]],back:['Looking back',[1.65,3.62,1.5],[.7,.2,1.1]],bath1:['Bathroom',[-.30,1.18,1.52],[-1.22,1.42,.95]],bath2:['Shower and WC',[-1.03,1.10,1.55],[-.50,.40,.50]],balcony:['Balcony',[.55,5.12,1.52],[2.7,5.72,1.0]],over:['Overview']};
const WALK=[[.36,1.10,.22,3.62],[.36,2.62,.30,1.00],[.36,2.62,3.50,3.72],[-.30,.45,1.10,1.40],[-.78,-.28,1.06,1.30],[-.98,-.70,.95,1.12],[.32,.68,-1.45,.40],[-1.2,2.0,-1.6,-.55],[.05,2.85,5.02,5.72]];
const free=(x,y)=>WALK.some(([a,b,c,d])=>x>=a&&x<=b&&y>=c&&y<=d);
let renderer;
try{renderer=H.renderer||new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){fail('This browser could not start 3D graphics. The renders below show the same room.');throw e}
// AgX with a little extra contrast, to match the offline renders
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{[^}]*\}/,'vec3 CustomToneMapping( vec3 color ){ vec3 c=AgXToneMapping(color); c=pow(max(c,vec3(0.)),vec3(1.24))*1.06; float l=dot(c,vec3(.2126,.7152,.0722)); return clamp(mix(vec3(l),c,1.12),0.,1.); }');
renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.92;
const scene=H.scene||new THREE.Scene();if(!H.scene)scene.background=new THREE.Color(0x1a110d);
const cam=H.camera||new THREE.PerspectiveCamera(62,1,.05,200);
// ---- loading with byte progress
const LIGHT={"lm_shell":1.3422,"lm_wood":1.904,"lm_soft":0.9135,"env_room":1.0859,"env_bath":1.1751,"env_balc":4.3189,"total":3695398,"lm_wp":2.1397};
const files={glb:'room.glb',shell:'lm_shell.webp',wood:'lm_wood.webp',soft:'lm_soft.webp',wp:'lm_wp.webp',envr:'env_room.webp',envb:'env_bath.webp',envx:'env_balc.webp',floor:'tex/floor.webp',wpaper:'tex/wpaper.webp',blanket:'tex/blanket.webp',rug:'tex/rug.webp',btile:'tex/btile.webp',btilem:'tex/btilem.webp',bfloor:'tex/bfloor.webp',balc:'tex/balc.webp',skirt:'tex/skirt.webp',cpanel:'tex/cpanel.webp',speck:'tex/speck.webp',dlam:'tex/dlam.webp',greytop:'tex/greytop.webp',oak:'tex/oak.webp',velvet:'tex/velvet.webp',velvet2:'tex/velvet2.webp',sheet:'tex/sheet.webp',plaster:'tex/plaster.webp',across:'tex/across.webp'};
let got=0;const total=LIGHT.total||9e6,buf={};
const bump=n=>{got+=n;const p=Math.min(99,got/total*100);$('bar').firstElementChild.style.width=p+'%';$('msg').textContent=`Loading the room, ${Math.round(p)}%`};
try{await Promise.all(Object.entries(files).map(async([k,u])=>{const z=k==='glb'&&typeof DecompressionStream==='function';let r=await fetch(new URL(z?u+'.gz':u,import.meta.url));if(!r.ok)throw Error(u);const rd=r.body.getReader(),parts=[];for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);bump(value.length)}buf[k]=new Blob(parts,{type:u.endsWith('glb')?'':'image/webp'});if(z){const h=new Uint8Array(await buf[k].slice(0,2).arrayBuffer());if(h[0]===31&&h[1]===139)buf[k]=await new Response(buf[k].stream().pipeThrough(new DecompressionStream('gzip'))).blob()}}))}catch(e){fail('The 3D room did not load. Reload the page to try again.');throw e}
const aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const tex=async(k,rep=true)=>{const b=await createImageBitmap(buf[k],{imageOrientation:'none',colorSpaceConversion:'none'});const t=new THREE.Texture(b);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;t.needsUpdate=true;return t};
const T={};for(const k of Object.keys(files))if(k!=='glb')T[k]=await tex(k,!['shell','wood','soft','wp','envr','envb','envx'].includes(k));
for(const k of['shell','wood','soft','wp'])T[k].channel=1;
const pm=new THREE.PMREMGenerator(renderer);
const env=(k,M)=>{const s=new THREE.Scene(),t=T[k];const g=new THREE.SphereGeometry(10,48,32);g.scale(-1,1,1);const m=new THREE.MeshBasicMaterial({map:t,toneMapped:false});m.color.setScalar(M);t.flipY=false;
 const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));   // image rows run top-down
 const q=new THREE.Mesh(g,m);q.rotation.y=-Math.PI/2;s.add(q);return pm.fromScene(s,0,.1,50).texture};
const ENV=env('envr',LIGHT.env_room),ENVB=env('envb',LIGHT.env_bath),ENVX=env('envx',LIGHT.env_balc);
// ---- materials
const strip=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_maps>',THREE.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );','').replace('texture2D( lightMap, vLightMapUv )','texture2D( lightMap, vLightMapUv, -1. )'))};return m};
const std=(lm,o)=>{const m=new THREE.MeshStandardMaterial({envMap:ENV,envMapIntensity:.85,...o});if(lm){m.lightMap=T[lm];m.lightMapIntensity=Math.PI*LIGHT['lm_'+lm]}return strip(m)};
const lit=(r,g,b,k,o={})=>{const m=new THREE.MeshBasicMaterial(o);m.color.setRGB(r*k,g*k,b*k);return m};
const col=(r,g,b)=>new THREE.Color().setRGB(r,g,b);
const floorRefl=new Reflector(new THREE.PlaneGeometry(3.7,5.0),{textureWidth:512,textureHeight:512,clipBias:.002,multisample:0});
floorRefl.rotation.x=-Math.PI/2;floorRefl.position.copy(V(1.68,2.35,0));floorRefl.updateMatrixWorld();
const rt=floorRefl.getRenderTarget();rt.texture.generateMipmaps=true;rt.texture.minFilter=THREE.LinearMipmapLinearFilter;
const polished=(o,k)=>{const m=std('shell',{...o,envMapIntensity:0});const base=m.onBeforeCompile;m.onBeforeCompile=s=>{base(s);s.uniforms.rT={value:rt.texture};s.uniforms.rM={value:RM};s.uniforms.rK={value:k};
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform sampler2D rT;uniform mat4 rM;uniform float rK;const float rT_=1.;').replace('#include <opaque_fragment>',`vec4 rp=rM*vec4(vWp,1.);vec2 ru=rp.xy/rp.w;vec2 tc=floor(vec2(vWp.x,-vWp.z)*1.25);vec2 th=fract(sin(vec2(dot(tc,vec2(127.1,311.7)),dot(tc,vec2(269.5,183.3))))*43758.5453)-.5;ru+=th*vec2(.0)*rT_+.0016*vec2(sin(vWp.x*9.+vWp.z*4.),sin(vWp.z*11.-vWp.x*5.));vec3 rc=(texture2D(rT,ru,1.2).rgb*2.+texture2D(rT,ru+vec2(.004,.002),1.8).rgb+texture2D(rT,ru-vec2(.004,.003),1.8).rgb)*.25;
 float ct=clamp(normalize(cameraPosition-vWp).y,0.,1.);float fr=.060+.80*pow(1.-ct,3.9);outgoingLight=outgoingLight*(1.-fr*rK)+min(rc,vec3(6.))*fr*rK;
 #include <opaque_fragment>`)};return m};
const RM=new THREE.Matrix4(),INV=floorRefl.matrixWorld.clone().invert();
const D={side:THREE.DoubleSide};
const amb=o=>new THREE.MeshStandardMaterial({envMap:ENV,envMapIntensity:.95,...o});
const MAT={wall:()=>std('shell',{map:T.plaster,color:col(.825,.820,.695),roughness:.7}),
 ceiling:()=>std('shell',{map:T.plaster,color:col(.84,.83,.80),roughness:.95}),
 floor:()=>polished({map:T.floor},.9),
 balc:()=>std('shell',{map:T.balc,roughness:0.34}),
 skirt:()=>std('shell',{map:T.skirt,color:col(.86,.86,.82),roughness:.26}),
 cpanel:()=>std('shell',{map:T.cpanel,roughness:0.14}),
 wpaper:()=>std('wp',{map:T.wpaper,roughness:0.55}),
 btile:()=>std('shell',{map:T.btile,roughness:0.15}),
 btilem:()=>std('shell',{map:T.btilem,roughness:0.17}),
 bfloor:()=>std('shell',{map:T.bfloor,roughness:0.28}),
 orange:()=>std('shell',{color:col(0.8,0.27,0.045),roughness:0.6}),
 redpaint:()=>std('shell',{color:col(0.42,0.05,0.02),roughness:0.6}),
 maroon:()=>std('wood',{color:col(.085,.044,.041),roughness:.42,envMapIntensity:.6}),
 mahog:()=>std('wood',{color:col(0.12,0.035,0.022),roughness:0.35}),
 ddark:()=>std('wood',{color:col(0.02,0.013,0.012),roughness:0.4}),
 dcream:()=>std('wood',{color:col(0.76,0.7,0.56),roughness:0.38}),
 speck:()=>std('wood',{map:T.speck,roughness:0.36}),
 dlam:()=>std('wood',{map:T.dlam,roughness:0.32}),
 greytop:()=>std('wood',{map:T.greytop,roughness:0.36}),
 oak:()=>std('wood',{map:T.oak,roughness:0.44}),
 white:()=>std('wood',{color:col(0.84,0.84,0.82),roughness:0.36}),
 acw:()=>std('wood',{color:col(0.8,0.78,0.68),roughness:0.42}),
 acdirt:()=>std('wood',{color:col(0.62,0.56,0.42),roughness:0.55}),
 dark:()=>std('wood',{color:col(0.03,0.03,0.03),roughness:0.6}),
 redb:()=>std('wood',{color:col(0.4,0.016,0.028),roughness:0.34}),
 yellowb:()=>std('wood',{color:col(0.8,0.36,0.05),roughness:0.36}),
 red:()=>std('wood',{color:col(0.6,0.02,0.02),roughness:0.3}),
 label:()=>std('wood',{color:col(0.75,0.72,0.35),roughness:0.5}),
 sheet:()=>std('soft',{map:T.sheet,roughness:1,...D}),
 blanket:()=>std('soft',{map:T.blanket,color:col(.92,.96,1),roughness:1,bumpMap:T.blanket,bumpScale:1.2,...D}),
 piping:()=>std('soft',{color:col(0.8,0.72,0.6),roughness:1,...D}),
 rug:()=>std('soft',{map:T.rug,roughness:1,bumpMap:T.rug,bumpScale:3,...D}),
 velvet:()=>std('soft',{map:T.velvet,roughness:0.92,...D}),
 velvet2:()=>std('soft',{map:T.velvet2,roughness:0.92,...D}),
 ceramic:()=>std('soft',{color:col(0.87,0.87,0.86),roughness:0.1}),
 chairb:()=>amb({color:col(.046,.036,.033),roughness:.42}),
 black:()=>amb({color:col(.012,.012,.013),roughness:.34}),
 blackm:()=>amb({color:col(.016,.015,.015),roughness:.48}),
 fanb:()=>amb({color:col(.24,.155,.062),roughness:.38,metalness:.45,...D}),
 whitef:()=>amb({color:col(.42,.42,.41),emissive:col(.30,.30,.285),roughness:.32}),
 plast:()=>amb({color:col(.36,.37,.37),emissive:col(.29,.29,.28),roughness:.36}),
 grey:()=>amb({color:col(.40,.40,.40),roughness:.5}),
 lblue:()=>amb({color:col(.05,.10,.30),roughness:.36}),
 gravel:()=>amb({color:col(.10,.09,.075),roughness:1}),
 hole:()=>lit(.015,.015,.015,1),
 chrome:()=>std(0,{color:col(.84,.84,.85),roughness:.12,metalness:1}),
 steel:()=>std(0,{color:col(.62,.61,.59),roughness:.29,metalness:1}),
 tsteel:()=>std(0,{color:col(.42,.41,.39),roughness:.35,metalness:1}),
 brass:()=>std(0,{color:col(.55,.40,.16),roughness:.3,metalness:1}),
 mirror:()=>std(0,{color:col(.93,.94,.94),roughness:0,metalness:1}),
 glass:()=>amb({color:col(.80,.87,.86),roughness:.03,transparent:true,opacity:.16,depthWrite:false,...D}),
 wglass:()=>amb({color:col(.30,.33,.33),roughness:.03,transparent:true,opacity:.28,depthWrite:false,...D}),
 dglass:()=>amb({color:col(.03,.035,.04),roughness:.04,transparent:true,opacity:.78,depthWrite:false,...D}),
 across:()=>{const m=lit(1,1,1,1.1,{map:T.across});return m},
 sky:()=>lit(.005,.006,.01,1),
 lamp:()=>lit(1,.97,.92,15),
 blamp:()=>lit(1,.97,.93,6),
 bulb:()=>lit(1,.62,.05,5)};
const cache={};
const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await buf.glb.arrayBuffer(),'');
const floors=[],lamps=[];
gltf.scene.traverse(o=>{if(!o.isMesh)return;const n=o.material.name.replace(/\.\d+$/,'');o.material=cache[n]||(cache[n]=(MAT[n]||MAT.plast)());if(n==='floor')floors.push(o);if(['lamp','bulb','ceiling','across','gravel','redpaint'].includes(n))lamps.push(o);if(n==='mirror')o.visible=false;if(n==='wglass'||n==='dglass')o.renderOrder=1;if(n==='glass')o.renderOrder=2});
scene.add(gltf.scene);
{const b=new THREE.Mesh(new THREE.SphereGeometry(.027,20,14),lit(1,.62,.05,5));b.position.copy(V(1.735,.098,2.555));scene.add(b);lamps.push(b)}
// true mirrors: dressing mirror and bathroom mirror
const mirSh={...Reflector.ReflectorShader,fragmentShader:Reflector.ReflectorShader.fragmentShader.replace('blendOverlay( base.rgb, color )','base.rgb * color')};
const mir=(shape,p,ry)=>{const m=new Reflector(new THREE.ShapeGeometry(shape,12),{textureWidth:1024,textureHeight:1024,clipBias:.001,color:0xf2f5f4,shader:mirSh,multisample:4});m.position.copy(p);m.rotation.y=ry;scene.add(m);return m};
const rr=(w,h,r)=>{const s=new THREE.Shape(),a=-w/2,b=-h/2;s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.absarc(a+w-r,b+r,r,-Math.PI/2,0);s.lineTo(a+w,b+h-r);s.absarc(a+w-r,b+h-r,r,0,Math.PI/2);s.lineTo(a+r,b+h);s.absarc(a+r,b+h-r,r,Math.PI/2,Math.PI);s.lineTo(a,b+r);s.absarc(a+r,b+r,r,Math.PI,Math.PI*1.5);return s};
const mirrors=[mir(rr(.461,1.431,.002),V(.0228,3.7375,1.3225),Math.PI/2),mir(rr(.442,.60,.002),V(-1.2474,1.514,1.562),Math.PI/2)];
// ---- camera state
let mode='walk',cur='',yaw=0,pitch=0,pos=V(...VIEWS.entry[1]),orb={a:2.75,e:.92,d:7.6},tw=null,dirty=true,keys={};
const look=(p,t)=>{const d=V(...t).sub(V(...p));return[Math.atan2(-d.x,-d.z),Math.atan2(d.y,Math.hypot(d.x,d.z))]};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mark=k=>{cur=k;for(const b of $('views').children)b.setAttribute('aria-pressed',b.dataset.v===k)};
function go(k,instant){const v=VIEWS[k];mark(k);keys={};
 if(k==='over'){mode='over';if(cam.aspect<.9){orb.a=1.9;orb.e=1.02}tw=null;dirty=true;return}
 const[y,p]=look(v[1],v[2]),to=V(...v[1]);if(mode==='over'||instant||calm){mode='walk';pos.copy(to);yaw=y;pitch=p;tw=null}else{let dy=(y-yaw)%(2*Math.PI);if(dy>Math.PI)dy-=2*Math.PI;if(dy<-Math.PI)dy+=2*Math.PI;tw={t:0,d:1.3,p0:pos.clone(),p1:to,y0:yaw,y1:yaw+dy,q0:pitch,q1:p}}dirty=true}
$('views').innerHTML=Object.entries(VIEWS).map(([k,v])=>`<button type="button" data-v="${k}" aria-pressed="false">${v[0]}</button>`).join('');
$('views').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.v)});
const ptr=new Map();let moved=0,pinch=0;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=0;pinch=0});
canvas.addEventListener('pointermove',e=>{const q=ptr.get(e.pointerId);if(!q)return;const dx=e.clientX-q[0],dy=e.clientY-q[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
 if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom((pinch-d)*.012);pinch=d;return}
 if(mode==='over'){orb.a-=dx*.006;orb.e=Math.min(1.45,Math.max(.35,orb.e+dy*.005))}else{tw=null;const k=cam.fov/62*.0042;yaw+=dx*k;pitch=Math.min(1.2,Math.max(-1.2,pitch+dy*k))}dirty=true});
const zoom=d=>{if(mode==='over')orb.d=Math.min(20,Math.max(5,orb.d+d*2));else baseFov=Math.min(80,Math.max(28,baseFov+d*6));size()};
const ray=new THREE.Raycaster();
const up=e=>{if(!ptr.delete(e.pointerId))return;if(moved<8&&e.type==='pointerup'){const r=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=ray.intersectObject(gltf.scene,true).find(h=>h.object.material.side!==THREE.BackSide&&!h.object.material.transparent);
  if(h&&h.point.y<.05&&h.face.normal.y>.5){let x=h.point.x,y=-h.point.z,best=[x,y];if(!free(x,y)){let bd=1e9;for(const[a,b,c,d]of WALK){const q=[Math.min(b,Math.max(a,x)),Math.min(d,Math.max(c,y))],k=(q[0]-x)**2+(q[1]-y)**2;if(k<bd){bd=k;best=q}}}
   const to=V(best[0],best[1],1.5);mark('');if(mode==='over'){mode='walk';pos.copy(to);pitch=-.08}else if(calm)pos.copy(to);else tw={t:0,d:Math.min(1.6,.4+pos.distanceTo(to)*.35),p0:pos.clone(),p1:to,y0:yaw,y1:yaw,q0:pitch,q1:pitch};dirty=true}}};
canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
canvas.addEventListener('wheel',e=>{if(mode==='walk'&&!e.ctrlKey&&document.activeElement!==canvas)return;e.preventDefault();zoom(Math.sign(e.deltaY)*.5)},{passive:false});
const KEY={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',KeyA:'l',KeyD:'r',ArrowLeft:'tl',ArrowRight:'tr',KeyQ:'tl',KeyE:'tr'};
canvas.addEventListener('keydown',e=>{const k=KEY[e.code];if(k){keys[k]=1;e.preventDefault();dirty=true}});addEventListener('keyup',e=>{delete keys[KEY[e.code]]});addEventListener('blur',()=>keys={});
let baseFov=62;
function size(){const w=stage.clientWidth,h=stage.clientHeight,r=Math.min(devicePixelRatio||1,w<700?1.75:2);renderer.setPixelRatio(r);renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?Math.min(88,baseFov*1.22):baseFov;cam.updateProjectionMatrix();rt.setSize(Math.round(w*r/2),Math.round(h*r/2));dirty=true}
if(!H.free)new ResizeObserver(size).observe(stage);size();
let last=performance.now(),seen=true;new IntersectionObserver(e=>{seen=e[0].isIntersecting;dirty=true}).observe(stage);
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(!seen)return;
 if(tw){tw.t+=dt/tw.d;const k=Math.min(1,tw.t),s=k*k*(3-2*k);pos.lerpVectors(tw.p0,tw.p1,s);yaw=tw.y0+(tw.y1-tw.y0)*s;pitch=tw.q0+(tw.q1-tw.q0)*s;if(k>=1)tw=null;dirty=true}
 if(mode==='walk'&&Object.keys(keys).length){tw=null;if(cur)mark('');yaw+=((keys.tl||0)-(keys.tr||0))*1.5*dt;const f=((keys.f||0)-(keys.b||0))*1.5*dt,s=((keys.r||0)-(keys.l||0))*1.5*dt;const nx=pos.x-Math.sin(yaw)*f+Math.cos(yaw)*s,ny=-pos.z+Math.cos(yaw)*f+Math.sin(yaw)*s;if(free(nx,ny)){pos.x=nx;pos.z=-ny}else if(free(nx,-pos.z))pos.x=nx;else if(free(pos.x,ny))pos.z=-ny;dirty=true}
 if(!dirty)return;dirty=false;draw()}
const CUT=[new THREE.Plane(new THREE.Vector3(0,-1,0),2.45),new THREE.Plane(new THREE.Vector3(0,0,-1),.125)];
function draw(){const F=H.free;if(F)pos.copy(F.p);const ov=F?F.ov:mode==='over';renderer.clippingPlanes=ov&&!F?CUT:[];for(const o of lamps)o.visible=!ov;const bt=!ov&&pos.x<-.06&&pos.z>-2.2&&pos.z<0,bx=!ov&&pos.z<-4.85,EV=bt?ENVB:bx?ENVX:ENV;for(const k in cache)if(cache[k].envMap&&k!=='floor'&&k!=='mirror')cache[k].envMap=EV;
 if(F){cam.position.copy(F.p);cam.lookAt(F.t)}else if(ov){const c=V(1.25,2.35,.45),D0=orb.d*(cam.aspect<.9?Math.max(1.15,.88/cam.aspect):Math.max(1,1.6/cam.aspect));cam.position.set(c.x+D0*Math.cos(orb.e)*Math.cos(orb.a),c.y+D0*Math.sin(orb.e),c.z+D0*Math.cos(orb.e)*Math.sin(orb.a));cam.lookAt(c)}else{cam.position.copy(pos);cam.rotation.set(pitch,yaw,0,'YXZ')}
 cam.updateMatrixWorld();for(const f of floors)f.visible=false;for(const m of mirrors)m.visible=false;
 if(!F||!F.lite)floorRefl.onBeforeRender(renderer,scene,cam);RM.copy(floorRefl.material.uniforms.textureMatrix.value).multiply(INV);
 for(const f of floors)f.visible=true;for(const m of mirrors)m.visible=!ov;
 renderer.render(scene,cam)}
go('entry',true);if(VIEWS[location.hash.slice(1)])go(location.hash.slice(1),true);
await renderer.compileAsync(scene,cam);draw();$('load').style.opacity=0;setTimeout(()=>$('load').style.display='none',650);if(!H.free)requestAnimationFrame(frame);
return {V,VIEWS,CUT,root:gltf.scene,size,go,draw,at:()=>[pos.x,-pos.z,yaw],set:(p,t)=>{mode='walk';pos.copy(V(...p));[yaw,pitch]=look(p,t);tw=null;draw()}};

}
