// Makes a room model smaller to download without a visible change: texture positions rounded to 1/8192, corners and
// triangles put in the order that packs best. Used by add-room.mjs; on its own: node tools/pack-model.mjs <in.glb> <out.glb>
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS, EXTMeshoptCompression} from '@gltf-transform/extensions';
import {MeshoptEncoder, MeshoptDecoder} from 'meshoptimizer';

export async function packer() {
  await MeshoptEncoder.ready; await MeshoptDecoder.ready;
  return new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder});
}
export function pack(doc) {
  const uses = new Map(), done = new Set(), prims = doc.getRoot().listMeshes().flatMap(m => m.listPrimitives());
  const all = p => [p.getIndices(), ...p.listAttributes()].filter(Boolean);
  for (const p of prims) for (const a of all(p)) uses.set(a, (uses.get(a) || 0) + 1);
  for (const p of prims) {
    for (const s of p.listSemantics()) if (s.startsWith('TEXCOORD')) { const a = p.getAttribute(s), v = a.getArray(); if (done.has(a) || !(v instanceof Float32Array)) continue; done.add(a); a.setArray(v.map(x => Math.round(x * 8192) / 8192)); }
    const ix = p.getIndices(); if (!ix || p.getMode() !== 4 || p.listTargets().length || all(p).some(a => uses.get(a) > 1)) continue;   // shared with another part: left as it is
    const order = new Uint32Array(ix.getArray()), [remap, unique] = MeshoptEncoder.reorderMesh(order, true, true);
    for (const a of p.listAttributes()) { const n = a.getElementSize(), from = a.getArray(), to = new from.constructor(unique * n); for (let i = 0; i < remap.length; i++) if (remap[i] !== 0xffffffff) for (let k = 0; k < n; k++) to[remap[i] * n + k] = from[i * n + k]; a.setArray(to); }
    ix.setArray(unique < 65536 ? new Uint16Array(order) : order);   // reorderMesh rewrites the list in place
  }
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method: EXTMeshoptCompression.EncoderMethod.QUANTIZE});
  return doc;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [from, to] = process.argv.slice(2), io = await packer(), out = await io.writeBinary(pack(await io.read(from)));
  console.log(from, fs.statSync(from).size, '->', out.length); fs.writeFileSync(to, out);
}
