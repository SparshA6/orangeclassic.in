// Turns a room model zip ("HOC_…zip") into a web-ready room folder.
//   node tools/add-room.mjs "C:/HOC/3D Models/HOC_6_Room_106.zip" 106 [name of the folder inside "Project files"]
// Writes assets/rooms/<id>/ (room.js, model, textures, pictures). Then add the room to its category in categories.json and run: npm run build
import AdmZip from 'adm-zip';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {packer, pack} from './pack-model.mjs';

const [zipPath, id, folder] = process.argv.slice(2);
if (!zipPath || !/^[a-z0-9-]+$/.test(id || '')) { console.error('Usage: node tools/add-room.mjs <zip> <id> [project folder]'); process.exit(1); }
const out = path.join(import.meta.dirname, '..', 'assets', 'rooms', id);
fs.mkdirSync(path.join(out, 'tex'), {recursive: true});
fs.mkdirSync(path.join(out, 'pics'), {recursive: true});

const entries = new AdmZip(zipPath).getEntries().filter(e => !e.isDirectory);
const re = new RegExp(`Project files/${folder || '[^/]+'}/web/(.+)$`);
const web = {};
for (const e of entries) { const m = e.entryName.match(re); if (m && !m[1].startsWith('img/')) web[m[1]] = e; }
if (!web['viewer.js'] || !web['room.json']) throw Error(`No web viewer in ${zipPath}`);

// ---- model: same geometry, packed with meshopt
const io = await packer();
const doc = await io.readBinary(new Uint8Array(Buffer.from(JSON.parse(web['room.json'].getData().toString()), 'base64')));
const glb = await io.writeBinary(pack(doc)), gz = gzipSync(glb, {level: 9});
fs.writeFileSync(path.join(out, 'room.glb'), glb); fs.writeFileSync(path.join(out, 'room.glb.gz'), gz);

// ---- viewer code: same materials and light, wrapped so a page can mount it
let js = web['viewer.js'].getData().toString();
const swap = (from, to) => { if (!js.includes(from)) throw Error(`${id}: viewer has changed, not found: ${from.slice(0, 80)}`); js = js.split(from).join(to); };
const used = [...js.match(/const files=\{([^}]*)\}/)[1].matchAll(/'([^']+\.jpg)'/g)].map(m => m[1]);

// ---- textures: webp, light maps kept finer than the rest
let total = gz.length;
await Promise.all(used.map(async f => {
  const to = path.join(out, f.replace(/\.jpg$/, '.webp'));
  await sharp(web[f].getData()).webp({quality: f.startsWith('lm_') ? 88 : /blanket/.test(f) ? 62 : 80, effort: 5}).toFile(to);
  total += fs.statSync(to).size;
}));
const light = JSON.parse(web['light.json'].getData().toString()); light.total = total;

js = js.replace(/const files=\{[^}]*\}/, s => s.replace(/\.jpg'/g, ".webp'").replace("'room.json'", "'room.glb'"));
swap("const $=i=>document.getElementById(i)", "const $=i=>host.querySelector('[data-r=\"'+i+'\"]')");
swap("document.querySelector('#bar i')", "$('bar').firstElementChild");
swap("await (await fetch('light.json')).json()", JSON.stringify(light));
swap("const r=await fetch(u)", "const z=k==='glb'&&typeof DecompressionStream==='function';let r=await fetch(new URL(z?u+'.gz':u,import.meta.url))");   // the model travels packed; a browser that can't unpack it gets the plain file
swap("buf[k]=new Blob(parts,{type:u.endsWith('json')?'':'image/jpeg'})", "buf[k]=new Blob(parts,{type:u.endsWith('glb')?'':'image/webp'});if(z){const h=new Uint8Array(await buf[k].slice(0,2).arrayBuffer());if(h[0]===31&&h[1]===139)buf[k]=await new Response(buf[k].stream().pipeThrough(new DecompressionStream('gzip'))).blob()}");
swap("await new GLTFLoader().parseAsync(Uint8Array.from(atob(JSON.parse(await buf.glb.text())),c=>c.charCodeAt(0)).buffer,'')", "await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await buf.glb.arrayBuffer(),'')");
swap("renderer=new THREE.WebGLRenderer(", "renderer=H.renderer||new THREE.WebGLRenderer(");
swap("const scene=new THREE.Scene();scene.background=new THREE.Color(0x1a110d);", "const scene=H.scene||new THREE.Scene();if(!H.scene)scene.background=new THREE.Color(0x1a110d);");
swap("const cam=new THREE.PerspectiveCamera(", "const cam=H.camera||new THREE.PerspectiveCamera(");
swap("function draw(){const ov=mode==='over';", "function draw(){const F=H.free;if(F)pos.copy(F.p);const ov=F?F.ov:mode==='over';");
swap("if(ov){const c=V(", "if(F){cam.position.copy(F.p);cam.lookAt(F.t)}else if(ov){const c=V(");
swap("setTimeout(()=>$('load').style.display='none',650);requestAnimationFrame(frame);", "setTimeout(()=>$('load').style.display='none',650);if(!H.free)requestAnimationFrame(frame);");
swap("\ndraw();$('load')", "\nawait renderer.compileAsync(scene,cam);draw();$('load')");
swap("renderer.clippingPlanes=ov?CUT:[]", "renderer.clippingPlanes=ov&&!F?CUT:[]");
swap("floorRefl.onBeforeRender(renderer,scene,cam);", "if(!F||!F.lite)floorRefl.onBeforeRender(renderer,scene,cam);");
swap("const ro=new ResizeObserver(size);ro.observe(stage);size();", "if(!H.free)new ResizeObserver(size).observe(stage);size();");
swap("window.__room=", "return {V,VIEWS,CUT,root:gltf.scene,size,");
js = js.replace(/(return \{V,VIEWS,CUT,root:gltf\.scene,size,)\{/, '$1');
const lines = js.split('\n'), n = lines.findLastIndex(l => l.startsWith('import ')) + 1;
js = `// Made by tools/add-room.mjs from ${path.basename(zipPath)}. Do not edit by hand.\n` + lines.slice(0, n).join('\n') +
  "\nimport {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';\nexport async function mount(host,H={}){\n" + lines.slice(n).join('\n') + '\n}\n';
fs.writeFileSync(path.join(out, 'room.js'), js);

// ---- pictures: two sizes
const pics = entries.filter(e => /\/Pictures\/[^/]+\.jpg$/i.test(e.entryName) && !/Video and model/.test(e.entryName));
await Promise.all(pics.map(async e => {
  const name = path.basename(e.entryName, '.jpg').replace(/^(\d) /, '0$1 ').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const img = sharp(e.getData());
  await Promise.all([img.clone().resize(1600).webp({quality: 78}).toFile(path.join(out, 'pics', name + '.webp')), img.clone().resize(800).webp({quality: 74}).toFile(path.join(out, 'pics', name + '-s.webp'))]);
}));
console.log(id, 'ready,', (total / 1e6).toFixed(1), 'MB to load,', pics.length, 'pictures');
