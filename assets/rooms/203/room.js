// Made by tools/add-room.mjs from HOC_9_Room_203.zip. Do not edit by hand.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
export async function mount(host,H={}){
const $=i=>host.querySelector('[data-r="'+i+'"]'),canvas=$('c'),stage=$('stage');
const fail=t=>{$('load').style.opacity=1;$('load').hidden=false;$('load').style.display='grid';$('msg').textContent=t;$('bar').hidden=true};
// Room coordinates: x = headboard wall to bathroom wall, y = entrance to balcony, z = up. three.js uses (x, z, -y).
const V=(x,y,z)=>new THREE.Vector3(x,z,-y);
const VIEWS={entry:['Entrance',[2.58,.42,1.52],[1.05,3.0,1.0]],beds:['Beds',[2.88,3.72,1.56],[.55,1.45,.80]],window:['Window side',[2.20,1.20,1.5],[1.15,5.4,1.05]],wall:['Mirror wall',[1.25,3.72,1.5],[3.05,1.95,1.15]],desk:['Chair and table',[1.75,3.85,1.45],[.3,4.9,.75]],bath1:['Shower and basin',[3.43,3.96,1.56],[4.30,4.62,.80]],bath2:['WC',[3.52,3.95,1.56],[4.35,3.12,.60]],balcony:['Balcony',[2.75,6.08,1.58],[.30,5.98,1.10]],view:['View outside',[2.05,5.92,1.58],[-1.2,8.4,1.25]],over:['Overview']};
const WALK=[[2.02,2.92,.18,4.32],[.25,2.92,3.55,4.02],[.80,2.50,3.55,5.18],[2.1,2.85,-1.05,.30],[1.3,4.1,-1.1,-.4],[2.80,3.45,3.18,3.62],[3.40,4.08,3.20,4.55],[3.40,3.62,3.2,4.62],[2.10,2.48,5.10,6.15],[.25,3.05,5.80,6.14]];
const free=(x,y)=>WALK.some(([a,b,c,d])=>x>=a&&x<=b&&y>=c&&y<=d);
let renderer;
try{renderer=H.renderer||new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){fail('This browser could not start 3D graphics. The renders below show the same room.');throw e}
// AgX with a little extra contrast, to match the offline renders
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{[^}]*\}/,'vec3 CustomToneMapping( vec3 color ){ vec3 c=AgXToneMapping(color); c=pow(max(c,vec3(0.)),vec3(1.18))*1.05; float l=dot(c,vec3(.2126,.7152,.0722)); return clamp(mix(vec3(l),c,1.12),0.,1.); }');
renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.92;
const scene=H.scene||new THREE.Scene();if(!H.scene)scene.background=new THREE.Color(0x1a110d);
const cam=H.camera||new THREE.PerspectiveCamera(62,1,.05,200);
// ---- loading with byte progress
const LIGHT={"lm_ext":4.0812,"lm_shell":4.5,"lm_soft":0.5715,"lm_wood":3.4907,"env_balc":1.414,"env_bath":4.5,"env_pano":1.1187,"env_room":2.898,"total":3640278};
const files={glb:'room.glb',shell:'lm_shell.webp',ext:'lm_ext.webp',pano:'env_pano.webp',wood:'lm_wood.webp',soft:'lm_soft.webp',envr:'env_room.webp',envb:'env_bath.webp',envx:'env_balc.webp',floor:'tex/floor.webp',btile:'tex/btile.webp',bwood:'tex/bwood.webp',bfloor:'tex/bfloor.webp',balc:'tex/balc.webp',ward:'tex/ward.webp',walnut:'tex/walnut.webp',plat:'tex/plat.webp',tabletop:'tex/tabletop.webp',velvet:'tex/velvet.webp',curtain:'tex/curtain.webp',hem:'tex/hem.webp',plaid:'tex/plaid.webp',rose:'tex/rose.webp',redfl:'tex/redfl.webp',rug:'tex/rug.webp',cormarble:'tex/cormarble.webp',corfloor:'tex/corfloor.webp',brick:'tex/brick.webp',plate:'tex/plate.webp',sheet:'tex/sheet.webp',plaster:'tex/plaster.webp'};
let got=0;const total=LIGHT.total||9e6,buf={};
const bump=n=>{got+=n;const p=Math.min(99,got/total*100);$('bar').firstElementChild.style.width=p+'%';$('msg').textContent=`Loading the room, ${Math.round(p)}%`};
try{await Promise.all(Object.entries(files).map(async([k,u])=>{const z=k==='glb'&&typeof DecompressionStream==='function';let r=await fetch(new URL(z?u+'.gz':u,import.meta.url));if(!r.ok)throw Error(u);const rd=r.body.getReader(),parts=[];for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);bump(value.length)}buf[k]=new Blob(parts,{type:u.endsWith('glb')?'':'image/webp'});if(z){const h=new Uint8Array(await buf[k].slice(0,2).arrayBuffer());if(h[0]===31&&h[1]===139)buf[k]=await new Response(buf[k].stream().pipeThrough(new DecompressionStream('gzip'))).blob()}}))}catch(e){fail('The 3D room did not load. Reload the page to try again.');throw e}
const aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const tex=async(k,rep=true)=>{const b=await createImageBitmap(buf[k],{imageOrientation:'none',colorSpaceConversion:'none'});const t=new THREE.Texture(b);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;t.needsUpdate=true;return t};
const T={};for(const k of Object.keys(files))if(k!=='glb')T[k]=await tex(k,!['pano','ext','shell','wood','soft','envr','envb','envx'].includes(k));
for(const k of['ext','shell','wood','soft'])T[k].channel=1;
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
const floorRefl=new Reflector(new THREE.PlaneGeometry(3.6,5.9),{textureWidth:512,textureHeight:512,clipBias:.002,multisample:0});
floorRefl.rotation.x=-Math.PI/2;floorRefl.position.copy(V(1.5,2.75,0));floorRefl.updateMatrixWorld();
const rt=floorRefl.getRenderTarget();rt.texture.generateMipmaps=true;rt.texture.minFilter=THREE.LinearMipmapLinearFilter;
const polished=(o,k)=>{const m=std('shell',{...o,envMapIntensity:0});const base=m.onBeforeCompile;m.onBeforeCompile=s=>{base(s);s.uniforms.rT={value:rt.texture};s.uniforms.rM={value:RM};s.uniforms.rK={value:k};
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform sampler2D rT;uniform mat4 rM;uniform float rK;const float rT_=1.;').replace('#include <opaque_fragment>',`vec4 rp=rM*vec4(vWp,1.);vec2 ru=rp.xy/rp.w;vec2 tc=floor(vec2(vWp.x,-vWp.z)*1.25);vec2 th=fract(sin(vec2(dot(tc,vec2(127.1,311.7)),dot(tc,vec2(269.5,183.3))))*43758.5453)-.5;ru+=th*vec2(.0)*rT_+.0016*vec2(sin(vWp.x*9.+vWp.z*4.),sin(vWp.z*11.-vWp.x*5.));vec3 rc=(texture2D(rT,ru,1.2).rgb*2.+texture2D(rT,ru+vec2(.004,.002),1.8).rgb+texture2D(rT,ru-vec2(.004,.003),1.8).rgb)*.25;
 float ct=clamp(normalize(cameraPosition-vWp).y,0.,1.);float fr=.060+.80*pow(1.-ct,3.9);outgoingLight=outgoingLight*(1.-fr*rK)+min(rc,vec3(6.))*fr*rK;
 #include <opaque_fragment>`)};return m};
const RM=new THREE.Matrix4(),INV=floorRefl.matrixWorld.clone().invert();
const D={side:THREE.DoubleSide};
const amb=o=>new THREE.MeshStandardMaterial({envMap:ENV,envMapIntensity:.95,...o});
const MAT={wall:()=>std('shell',{map:T.plaster,color:col(0.8,0.79,0.6),roughness:0.7}),
 ceiling:()=>std('shell',{map:T.plaster,color:col(0.82,0.8,0.77),roughness:0.95}),
 bwhite:()=>std('shell',{map:T.plaster,color:col(0.8,0.8,0.83),roughness:0.9}),
 floor:()=>polished({map:T.floor},.9),
 balc:()=>std('shell',{map:T.balc,roughness:0.22}),
 skirt:()=>std('shell',{color:col(.42,.35,.245),roughness:.34}),
 kerb:()=>std('shell',{color:col(.52,.47,.38),roughness:.6}),
 btile:()=>std('shell',{map:T.btile,roughness:0.14}),
 bwood:()=>std('shell',{map:T.bwood,roughness:0.26}),
 bfloor:()=>std('shell',{map:T.bfloor,roughness:0.26}),
 cormarble:()=>std('shell',{map:T.cormarble,roughness:0.16}),
 corfloor:()=>std('shell',{map:T.corfloor,roughness:0.16}),
 ward:()=>std('wood',{map:T.ward,roughness:0.42}),
 walnut:()=>std('wood',{map:T.walnut,roughness:0.4}),
 plat:()=>std('wood',{map:T.plat,roughness:0.42}),
 tabletop:()=>std('wood',{map:T.tabletop,roughness:0.26}),
 maroon:()=>std('wood',{color:col(0.05,0.024,0.022),roughness:0.3}),
 bdoor:()=>std('wood',{color:col(0.058,0.028,0.026),roughness:0.3}),
 cream:()=>std('wood',{map:T.plaster,color:col(.76,.71,.57),roughness:.40}),
 mframe:()=>std('wood',{color:col(0.045,0.055,0.045),roughness:0.38}),
 white:()=>std('wood',{color:col(0.84,0.84,0.82),roughness:0.34}),
 whitef:()=>std('wood',{color:col(0.84,0.84,0.82),roughness:0.32}),
 plast:()=>std('wood',{color:col(0.8,0.8,0.78),roughness:0.4}),
 ivory:()=>std('wood',{color:col(0.8,0.77,0.66),roughness:0.3}),
 acw:()=>std('wood',{color:col(0.74,0.71,0.6),roughness:0.42}),
 acdirt:()=>std('wood',{color:col(0.36,0.33,0.27),roughness:0.6}),
 acback:()=>std('wood',{color:col(0.4,0.36,0.27),roughness:0.55}),
 rail:()=>std('wood',{color:col(0.02,0.018,0.02),roughness:0.42}),
 dark:()=>std('wood',{color:col(0.03,0.03,0.03),roughness:0.6}),
 awning:()=>std('wood',{color:col(.62,.075,.035),roughness:.7,side:THREE.DoubleSide}),
 brick:()=>std('wood',{map:T.brick,roughness:0.95}),
 mustard:()=>std('wood',{color:col(0.27,0.15,0.05),roughness:0.8}),
 turq:()=>std('wood',{color:col(0.055,0.105,0.12),roughness:0.6}),
 sheet:()=>std('soft',{map:T.sheet,roughness:1,...D}),
 plaid:()=>std('soft',{map:T.plaid,roughness:1,bumpMap:T.plaid,bumpScale:.8,...D}),
 rose:()=>std('soft',{map:T.rose,roughness:1,...D}),
 redfl:()=>std('soft',{map:T.redfl,roughness:1,...D}),
 rug:()=>std('soft',{map:T.rug,roughness:1,bumpMap:T.rug,bumpScale:3,...D}),
 velvet:()=>std('soft',{map:T.velvet,roughness:0.92,...D}),
 curtain:()=>std('soft',{map:T.curtain,roughness:0.85,...D}),
 hem:()=>std('soft',{map:T.hem,roughness:0.9,...D}),
 ceramic:()=>std('soft',{color:col(0.88,0.88,0.86),roughness:0.1}),
 bucket:()=>std('soft',{color:col(0.3,0.01,0.018),roughness:0.34,...D}),
 binred:()=>std('soft',{color:col(0.42,0.007,0.014),roughness:0.28}),
 pink:()=>std('soft',{color:col(0.72,0.1,0.22),roughness:0.38}),
 hose:()=>std('soft',{color:col(0.76,0.74,0.68),roughness:0.45}),
 chairb:()=>amb({color:col(.018,.013,.012),roughness:.36}),
 black:()=>amb({color:col(.012,.012,.013),roughness:.35}),
 blackm:()=>amb({color:col(.050,.026,.018),roughness:.36,metalness:.2}),
 fanb:()=>amb({color:col(.105,.062,.032),roughness:.36,metalness:.3,...D}),
 grey:()=>amb({color:col(.35,.35,.35),roughness:.45}),
 grille:()=>amb({color:col(.035,.032,.03),roughness:.7}),
 smoke:()=>amb({color:col(.035,.04,.045),roughness:.18}),
 braid:()=>amb({color:col(.42,.41,.39),roughness:.38,metalness:.8}),
 red:()=>amb({color:col(.55,.03,.03),roughness:.4}),
 blue:()=>amb({color:col(.03,.12,.55),roughness:.4}),
 lblue:()=>amb({color:col(.62,.68,.95),roughness:.6}),
 plate:()=>amb({map:T.plate,roughness:.4}),
 hole:()=>lit(.015,.015,.015,1),
 chrome:()=>std(0,{color:col(.80,.80,.81),roughness:.14,metalness:1}),
 steel:()=>std(0,{color:col(.60,.60,.60),roughness:.30,metalness:1}),
 brass:()=>std(0,{color:col(.62,.42,.14),roughness:.28,metalness:1}),
 mirror:()=>std(0,{color:col(.90,.92,.91),roughness:0,metalness:1}),
 glass:()=>amb({color:col(.80,.87,.86),roughness:.03,transparent:true,opacity:.18,depthWrite:false,...D}),
 dglass:()=>amb({color:col(.35,.38,.40),roughness:.04,transparent:true,opacity:.22,depthWrite:false,...D}),
 lamp:()=>lit(1,.97,.93,14),
 bulb:()=>lit(1,.97,.92,14),
 ledp:()=>lit(.80,.87,1,3.0)};
const cache={};
const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await buf.glb.arrayBuffer(),'');
const floors=[],lamps=[];
gltf.scene.traverse(o=>{if(!o.isMesh)return;const n0=o.material.name.replace(/\.\d+$/,''),near=/^lm_ext/.test(o.name)||/^lm_ext/.test(o.parent?.name||''),n=near?'E_'+n0:n0;if(near){lamps.push(o);if(!MAT[n])MAT[n]=()=>{const m=(MAT[n0]||MAT.plast)().clone();return std('ext',{map:m.map,color:m.color,roughness:m.roughness})}}o.material=cache[n]||(cache[n]=(MAT[n]||MAT.plast)());if(n==='floor')floors.push(o);if(['lamp','bulb','ledp','ceiling','fanb','blackm','brass'].includes(n))lamps.push(o);if(n==='mirror')o.visible=false;if(n==='dglass')o.renderOrder=1;if(n==='glass')o.renderOrder=2});
scene.add(gltf.scene);
const pano=(()=>{const g=new THREE.SphereGeometry(70,64,40);g.scale(-1,1,1);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));const m=new THREE.MeshBasicMaterial({map:T.pano,depthWrite:false});m.color.setScalar(LIGHT.env_pano);const q=new THREE.Mesh(g,m);q.rotation.y=-Math.PI/2;q.position.copy(V(2.15,5.95,1.54));q.renderOrder=-1;scene.add(q);return q})();
// true mirrors: dressing mirror and bathroom mirror
const mirSh={...Reflector.ReflectorShader,fragmentShader:Reflector.ReflectorShader.fragmentShader.replace('blendOverlay( base.rgb, color )','base.rgb * color')};
const mir=(shape,p,ry)=>{const m=new Reflector(new THREE.ShapeGeometry(shape,12),{textureWidth:1024,textureHeight:1024,clipBias:.001,color:0xf2f5f4,shader:mirSh,multisample:4});m.position.copy(p);m.rotation.y=ry;scene.add(m);return m};
const rr=(w,h,r)=>{const s=new THREE.Shape(),a=-w/2,b=-h/2;s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.absarc(a+w-r,b+r,r,-Math.PI/2,0);s.lineTo(a+w,b+h-r);s.absarc(a+w-r,b+h-r,r,0,Math.PI/2);s.lineTo(a+r,b+h);s.absarc(a+r,b+h-r,r,Math.PI/2,Math.PI);s.lineTo(a,b+r);s.absarc(a+r,b+r,r,Math.PI,Math.PI*1.5);return s};
const arch=()=>{const s=new THREE.Shape(),w=.1825,R0=(.2225*.2225+.09*.09)/.18,R=R0-.040,zc=1.835-R0-1.5425,b=1.290-1.5425,a=Math.asin(w/R);s.moveTo(-w,b);s.lineTo(w,b);for(let i=0;i<=24;i++){const t=a-2*a*i/24;s.lineTo(R*Math.sin(t),zc+R*Math.cos(t))}s.lineTo(-w,b);return s};
const mirrors=[mir(arch(),V(3.0888,2.7425,1.5425),-Math.PI/2),mir(rr(.358,.553,.002),V(4.5738,4.625,1.5775),-Math.PI/2)];
// ---- camera state
let mode='walk',cur='',yaw=0,pitch=0,pos=V(...VIEWS.entry[1]),orb={a:.50,e:.98,d:7.4},tw=null,dirty=true,keys={};
const look=(p,t)=>{const d=V(...t).sub(V(...p));return[Math.atan2(-d.x,-d.z),Math.atan2(d.y,Math.hypot(d.x,d.z))]};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mark=k=>{cur=k;for(const b of $('views').children)b.setAttribute('aria-pressed',b.dataset.v===k)};
function go(k,instant){const v=VIEWS[k];mark(k);keys={};
 if(k==='over'){mode='over';if(cam.aspect<.9){orb.a=0;orb.e=1.05}tw=null;dirty=true;return}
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
const CUT=[new THREE.Plane(new THREE.Vector3(0,-1,0),2.30),new THREE.Plane(new THREE.Vector3(0,0,-1),.004),new THREE.Plane(new THREE.Vector3(0,0,1),6.40),new THREE.Plane(new THREE.Vector3(0,1,0),.15)];
function draw(){const F=H.free;if(F)pos.copy(F.p);const ov=F?F.ov:mode==='over';renderer.clippingPlanes=ov&&!F?CUT:[];for(const o of lamps)o.visible=!ov;pano.visible=!ov;renderer.toneMappingExposure=0;const bt=!ov&&pos.x>3.16&&pos.z<-2.7&&pos.z>-4.9,bx=!ov&&pos.z<-5.52,EV=bt?ENVB:bx?ENVX:ENV;renderer.toneMappingExposure=ov?2.1:bx?1.15:bt?2.15:2.8;for(const k in cache)if(cache[k].envMap&&k!=='floor'&&k!=='mirror')cache[k].envMap=EV;
 if(F){cam.position.copy(F.p);cam.lookAt(F.t)}else if(ov){const c=V(2,3.1,0.2),D0=orb.d*(cam.aspect<.9?Math.max(1.15,.88/cam.aspect):Math.max(1,1.6/cam.aspect));cam.position.set(c.x+D0*Math.cos(orb.e)*Math.cos(orb.a),c.y+D0*Math.sin(orb.e),c.z+D0*Math.cos(orb.e)*Math.sin(orb.a));cam.lookAt(c)}else{cam.position.copy(pos);cam.rotation.set(pitch,yaw,0,'YXZ')}
 cam.updateMatrixWorld();for(const f of floors)f.visible=false;for(const m of mirrors)m.visible=false;
 if(!F||!F.lite)floorRefl.onBeforeRender(renderer,scene,cam);RM.copy(floorRefl.material.uniforms.textureMatrix.value).multiply(INV);
 for(const f of floors)f.visible=true;for(const m of mirrors)m.visible=!ov;
 renderer.render(scene,cam)}
go('entry',true);if(VIEWS[location.hash.slice(1)])go(location.hash.slice(1),true);
await renderer.compileAsync(scene,cam);draw();$('load').style.opacity=0;setTimeout(()=>$('load').style.display='none',650);if(!H.free)requestAnimationFrame(frame);
return {V,VIEWS,CUT,root:gltf.scene,size,go,draw,at:()=>[pos.x,-pos.z,yaw],set:(p,t)=>{mode='walk';pos.copy(V(...p));[yaw,pitch]=look(p,t);tw=null;draw()}};

}
