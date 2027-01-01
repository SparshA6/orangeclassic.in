// Made by tools/add-room.mjs from HOC_10_Room_204_II.zip. Do not edit by hand.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
export async function mount(host,H={}){
const $=i=>host.querySelector('[data-r="'+i+'"]'),canvas=$('c'),stage=$('stage');
const fail=t=>{$('load').style.opacity=1;$('load').hidden=false;$('load').style.display='grid';$('msg').textContent=t;$('bar').hidden=true};
// Room coordinates: x = desk wall to berths, y = entrance to window wall, z = up. three.js uses (x, z, -y).
const V=(x,y,z)=>new THREE.Vector3(x,z,-y);
const VIEWS={entry:['Entrance',[2.80,.22,1.48],[1.15,2.75,1.0]],bed:['Bed',[2.95,1.70,1.45],[.2,1.35,.80]],tv:['TV side',[2.22,.30,1.46],[3.2,2.35,1.05]],mirror:['Mirror wall',[2.28,1.62,1.45],[.75,0,1.15]],doors:['Looking back',[2.38,2.78,1.48],[2.25,0,1.08]],bath1:['Bathroom',[2.02,-.32,1.55],[1.02,-.86,.56]],bath2:['Shower',[1.36,-.36,1.52],[1.92,-1.33,.80]],corridor:['Corridor',[2.92,.30,1.48],[2.95,-1.4,1.1]],over:['Overview']};
const WALK=[[2.18,3.05,.12,1.75],[2.18,2.62,.12,2.86],[.60,3.05,.16,.46],[1.78,2.10,-.50,.40],[1.50,2.08,-.92,-.28],[1.28,2.08,-.55,-.28],[2.66,3.08,-1.2,.40],[2.66,4.75,-1.2,-.28]];
const free=(x,y)=>WALK.some(([a,b,c,d])=>x>=a&&x<=b&&y>=c&&y<=d);
let renderer;
try{renderer=H.renderer||new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){fail('This browser could not start 3D graphics. The renders below show the same room.');throw e}
// AgX with a little extra contrast, to match the offline renders
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{[^}]*\}/,'vec3 CustomToneMapping( vec3 color ){ vec3 c=AgXToneMapping(color); c=pow(max(c,vec3(0.)),vec3(1.24))*1.06; float l=dot(c,vec3(.2126,.7152,.0722)); return clamp(mix(vec3(l),c,1.12),0.,1.); }');
renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.92;
const scene=H.scene||new THREE.Scene();if(!H.scene)scene.background=new THREE.Color(0x1a110d);
const cam=H.camera||new THREE.PerspectiveCamera(62,1,.05,200);
// ---- loading with byte progress
const LIGHT={"lm_shell":4.5,"lm_soft":1.1103,"lm_wood":4.5,"env_balc":4.5,"env_bath":3.3202,"env_room":2.6435,"total":2380874};
const files={glb:'room.glb',shell:'lm_shell.webp',wood:'lm_wood.webp',soft:'lm_soft.webp',envr:'env_room.webp',envb:'env_bath.webp',envx:'env_balc.webp',floor:'tex/floor.webp',bfloor:'tex/bfloor.webp',btile:'tex/btile.webp',bwood:'tex/bwood.webp',corfloor:'tex/corfloor.webp',cpanel:'tex/cpanel.webp',cpanelw:'tex/cpanelw.webp',skirt:'tex/skirt.webp',nstop:'tex/nstop.webp',dlam:'tex/dlam.webp',pale:'tex/pale.webp',blanket:'tex/blanket.webp',velvet:'tex/velvet.webp',velvet2:'tex/velvet2.webp',mat:'tex/mat.webp',sheet:'tex/sheet.webp',plaster:'tex/plaster.webp',dplate:'tex/dplate.webp',view:'tex/view.webp'};
let got=0;const total=LIGHT.total||9e6,buf={};
const bump=n=>{got+=n;const p=Math.min(99,got/total*100);$('bar').firstElementChild.style.width=p+'%';$('msg').textContent=`Loading the room, ${Math.round(p)}%`};
try{await Promise.all(Object.entries(files).map(async([k,u])=>{const z=k==='glb'&&typeof DecompressionStream==='function';let r=await fetch(new URL(z?u+'.gz':u,import.meta.url));if(!r.ok)throw Error(u);const rd=r.body.getReader(),parts=[];for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);bump(value.length)}buf[k]=new Blob(parts,{type:u.endsWith('glb')?'':'image/webp'});if(z){const h=new Uint8Array(await buf[k].slice(0,2).arrayBuffer());if(h[0]===31&&h[1]===139)buf[k]=await new Response(buf[k].stream().pipeThrough(new DecompressionStream('gzip'))).blob()}}))}catch(e){fail('The 3D room did not load. Reload the page to try again.');throw e}
const aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const tex=async(k,rep=true)=>{const b=await createImageBitmap(buf[k],{imageOrientation:'none',colorSpaceConversion:'none'});const t=new THREE.Texture(b);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;t.needsUpdate=true;return t};
const T={};for(const k of Object.keys(files))if(k!=='glb')T[k]=await tex(k,!['shell','wood','soft','envr','envb','envx'].includes(k));
for(const k of['shell','wood','soft'])T[k].channel=1;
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
const floorRefl=new Reflector(new THREE.PlaneGeometry(3.36,3.04),{textureWidth:512,textureHeight:512,clipBias:.002,multisample:0});
floorRefl.rotation.x=-Math.PI/2;floorRefl.position.copy(V(1.679,1.516,0));floorRefl.updateMatrixWorld();
const rt=floorRefl.getRenderTarget();rt.texture.generateMipmaps=true;rt.texture.minFilter=THREE.LinearMipmapLinearFilter;
const polished=(o,k)=>{const m=std('shell',{...o,envMapIntensity:0});const base=m.onBeforeCompile;m.onBeforeCompile=s=>{base(s);s.uniforms.rT={value:rt.texture};s.uniforms.rM={value:RM};s.uniforms.rK={value:k};
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform sampler2D rT;uniform mat4 rM;uniform float rK;const float rT_=1.;').replace('#include <opaque_fragment>',`vec4 rp=rM*vec4(vWp,1.);vec2 ru=rp.xy/rp.w;vec2 tc=floor(vec2(vWp.x,-vWp.z)*1.25);vec2 th=fract(sin(vec2(dot(tc,vec2(127.1,311.7)),dot(tc,vec2(269.5,183.3))))*43758.5453)-.5;ru+=th*vec2(.0)*rT_+.0016*vec2(sin(vWp.x*9.+vWp.z*4.),sin(vWp.z*11.-vWp.x*5.));vec3 rc=(texture2D(rT,ru,1.2).rgb*2.+texture2D(rT,ru+vec2(.004,.002),1.8).rgb+texture2D(rT,ru-vec2(.004,.003),1.8).rgb)*.25;
 float ct=clamp(normalize(cameraPosition-vWp).y,0.,1.);float fr=.060+.80*pow(1.-ct,3.9);outgoingLight=outgoingLight*(1.-fr*rK)+min(rc,vec3(6.))*fr*rK;
 #include <opaque_fragment>`)};return m};
const RM=new THREE.Matrix4(),INV=floorRefl.matrixWorld.clone().invert();
const D={side:THREE.DoubleSide};
const amb=o=>new THREE.MeshStandardMaterial({envMap:ENV,envMapIntensity:.95,...o});
const MAT={wall:()=>std('shell',{map:T.plaster,color:col(0.8,0.75,0.585),roughness:0.7}),
 ceiling:()=>std('shell',{map:T.plaster,color:col(0.8,0.775,0.755),roughness:0.95}),
 bwhite:()=>std('shell',{map:T.plaster,color:col(0.82,0.815,0.79),roughness:0.9}),
 floor:()=>polished({map:T.floor,color:col(.80,.757,.675)},.9),
 bfloor:()=>std('shell',{map:T.bfloor,roughness:0.22}),
 btile:()=>std('shell',{map:T.btile,color:col(0.92,0.92,0.92),roughness:0.15}),
 bwood:()=>std('shell',{map:T.bwood,color:col(0.7,0.69,0.71),roughness:0.24}),
 corfloor:()=>std('shell',{map:T.corfloor,roughness:0.18}),
 cpanel:()=>std('shell',{map:T.cpanel,roughness:0.18}),
 cpanelw:()=>std('shell',{map:T.cpanelw,roughness:0.12}),
 skirt:()=>std('shell',{map:T.skirt,roughness:0.28}),
 maroon:()=>std('wood',{color:col(.030,.0135,.0125),roughness:.36,envMapIntensity:.7}),
 cream:()=>std('wood',{color:col(0.78,0.73,0.63),roughness:0.38}),
 mauve:()=>std('wood',{color:col(0.33,0.235,0.215),roughness:0.44}),
 dlam:()=>std('wood',{map:T.dlam,color:col(0.6,0.47,0.44),roughness:0.32}),
 nstop:()=>std('wood',{map:T.nstop,roughness:0.34}),
 pale:()=>std('wood',{map:T.pale,roughness:0.36}),
 white:()=>std('wood',{color:col(0.84,0.84,0.82),roughness:0.36}),
 plast:()=>std('wood',{color:col(0.82,0.83,0.84),roughness:0.36}),
 acw:()=>std('wood',{color:col(0.8,0.78,0.72),roughness:0.42}),
 dark:()=>std('wood',{color:col(0.03,0.03,0.03),roughness:0.6}),
 ddark:()=>std('wood',{color:col(0.02,0.013,0.012),roughness:0.4}),
 redb:()=>std('wood',{color:col(0.36,0.01,0.022),roughness:0.32}),
 blueb:()=>std('wood',{color:col(0.03,0.12,0.36),roughness:0.36}),
 hose:()=>std('wood',{color:col(0.74,0.68,0.55),roughness:0.46}),
 lgrey:()=>std('wood',{color:col(0.47,0.48,0.5),roughness:0.5}),
 blamp:()=>std('wood',{color:col(0.86,0.86,0.85),roughness:0.32}),
 dplate:()=>std('wood',{map:T.dplate,roughness:0.32}),
 sheet:()=>std('soft',{map:T.sheet,color:col(0.75,0.755,0.765),roughness:1,...D}),
 mattr:()=>std('soft',{map:T.sheet,color:col(0.52,0.45,0.36),roughness:0.95,...D}),
 blanket:()=>std('soft',{map:T.blanket,color:col(.82,.88,.92),roughness:1,bumpMap:T.blanket,bumpScale:1.0,...D}),
 mat:()=>std('soft',{map:T.mat,color:col(.62,.66,.80),roughness:1,bumpMap:T.mat,bumpScale:2,...D}),
 velvet:()=>std('soft',{map:T.velvet,color:col(0.72,0.76,0.88),roughness:0.92,...D}),
 velvet2:()=>std('soft',{map:T.velvet2,color:col(0.72,0.76,1),roughness:0.92,...D}),
 ceramic:()=>std('soft',{color:col(0.8,0.8,0.79),roughness:0.1}),
 whitef:()=>std('soft',{color:col(0.84,0.84,0.82),roughness:0.32}),
 chairb:()=>amb({color:col(.030,.023,.021),roughness:.40}),
 black:()=>amb({color:col(.012,.012,.013),roughness:.32}),
 blackm:()=>amb({color:col(.016,.015,.015),roughness:.48}),
 screen:()=>amb({color:col(.008,.008,.010),roughness:.14}),
 btop:()=>amb({color:col(.022,.019,.019),roughness:.34}),
 fanb:()=>amb({color:col(.026,.020,.018),roughness:.38,...D}),
 brass:()=>amb({color:col(.028,.022,.020),roughness:.34}),
 grey:()=>amb({color:col(.32,.32,.32),roughness:.5}),
 gedge:()=>amb({color:col(.10,.16,.12),roughness:.25}),
 leafg:()=>amb({color:col(.040,.115,.032),roughness:.16}),
 leafb:()=>amb({color:col(.02,.05,.12),roughness:.16}),
 hole:()=>lit(.012,.012,.012,1),
 chrome:()=>std(0,{color:col(.84,.84,.85),roughness:.12,metalness:1}),
 steel:()=>std(0,{color:col(.62,.61,.59),roughness:.29,metalness:1}),
 tsteel:()=>std(0,{color:col(.50,.48,.45),roughness:.35,metalness:1}),
 mirror:()=>std(0,{color:col(.90,.93,.90),roughness:0,metalness:1}),
 glass:()=>amb({color:col(.80,.87,.86),roughness:.03,transparent:true,opacity:.16,depthWrite:false,...D}),
 wglass:()=>amb({color:col(.6,.64,.66),roughness:.03,transparent:true,opacity:.10,depthWrite:false,...D}),
 dglass:()=>amb({color:col(.03,.035,.04),roughness:.04,transparent:true,opacity:.78,depthWrite:false,...D}),
 view:()=>lit(1,1,1,1.6,{map:T.view}),
 bview:()=>lit(1,.86,.76,2.6),
 lamp:()=>lit(1,.97,.92,15),
 bulb:()=>lit(1,.98,.94,9)};
const cache={};
const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await buf.glb.arrayBuffer(),'');
const floors=[],lamps=[];
gltf.scene.traverse(o=>{if(!o.isMesh)return;const n=o.material.name.replace(/\.\d+$/,'');o.material=cache[n]||(cache[n]=(MAT[n]||MAT.plast)());if(n==='floor')floors.push(o);if(['lamp','bulb','ceiling','view','bview'].includes(n))lamps.push(o);if(n==='mirror')o.visible=false;if(n==='wglass'||n==='dglass')o.renderOrder=1;if(n==='glass')o.renderOrder=2});
scene.add(gltf.scene);
// true mirrors: dressing mirror and bathroom mirror
const mirSh={...Reflector.ReflectorShader,fragmentShader:Reflector.ReflectorShader.fragmentShader.replace('blendOverlay( base.rgb, color )','base.rgb * color')};
const mir=(shape,p,ry)=>{const m=new Reflector(new THREE.ShapeGeometry(shape,12),{textureWidth:1024,textureHeight:1024,clipBias:.001,color:0xf2f5f4,shader:mirSh,multisample:4});m.position.copy(p);m.rotation.y=ry;scene.add(m);return m};
const rr=(w,h,r)=>{const s=new THREE.Shape(),a=-w/2,b=-h/2;s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.absarc(a+w-r,b+r,r,-Math.PI/2,0);s.lineTo(a+w,b+h-r);s.absarc(a+w-r,b+h-r,r,0,Math.PI/2);s.lineTo(a+r,b+h);s.absarc(a+r,b+h-r,r,Math.PI/2,Math.PI);s.lineTo(a,b+r);s.absarc(a+r,b+r,r,Math.PI,Math.PI*1.5);return s};
const mirrors=[mir(rr(.437,.577,.048),V(.905,.0118,1.437),Math.PI),mir(rr(.413,.508,.002),V(.8285,-.4565,1.294),Math.PI/2)];
// ---- camera state
let mode='walk',cur='',yaw=0,pitch=0,pos=V(...VIEWS.entry[1]),orb={a:2.35,e:1.16,d:6.2},tw=null,dirty=true,keys={};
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
const CUT=[new THREE.Plane(new THREE.Vector3(0,-1,0),2.02),new THREE.Plane(new THREE.Vector3(0,0,-1),1.50)];
function draw(){const F=H.free;if(F)pos.copy(F.p);const ov=F?F.ov:mode==='over';renderer.clippingPlanes=ov&&!F?CUT:[];for(const o of lamps)o.visible=!ov;renderer.toneMappingExposure=0;const bt=!ov&&pos.z>.08&&pos.x<2.42,bx=!ov&&pos.z>.08&&pos.x>=2.42,EV=bt?ENVB:bx?ENVX:ENV;renderer.toneMappingExposure=ov?1.92:bx?1.92:bt?1.92:1.92;for(const k in cache)if(cache[k].envMap&&k!=='floor'&&k!=='mirror')cache[k].envMap=EV;
 if(F){cam.position.copy(F.p);cam.lookAt(F.t)}else if(ov){const c=V(1.75,0.85,0.35),D0=orb.d*(cam.aspect<.9?Math.max(1.15,.88/cam.aspect):Math.max(1,1.6/cam.aspect));cam.position.set(c.x+D0*Math.cos(orb.e)*Math.cos(orb.a),c.y+D0*Math.sin(orb.e),c.z+D0*Math.cos(orb.e)*Math.sin(orb.a));cam.lookAt(c)}else{cam.position.copy(pos);cam.rotation.set(pitch,yaw,0,'YXZ')}
 cam.updateMatrixWorld();for(const f of floors)f.visible=false;for(const m of mirrors)m.visible=false;
 if(!F||!F.lite)floorRefl.onBeforeRender(renderer,scene,cam);RM.copy(floorRefl.material.uniforms.textureMatrix.value).multiply(INV);
 for(const f of floors)f.visible=true;for(const m of mirrors)m.visible=!ov;
 renderer.render(scene,cam)}
go('entry',true);if(VIEWS[location.hash.slice(1)])go(location.hash.slice(1),true);
await renderer.compileAsync(scene,cam);draw();$('load').style.opacity=0;setTimeout(()=>$('load').style.display='none',650);if(!H.free)requestAnimationFrame(frame);
return {V,VIEWS,CUT,root:gltf.scene,size,go,draw,at:()=>[pos.x,-pos.z,yaw],set:(p,t)=>{mode='walk';pos.copy(V(...p));[yaw,pitch]=look(p,t);tw=null;draw()}};

}
