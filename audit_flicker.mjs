import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
process.chdir(__dirname);
import fs from 'fs';
import * as THREE from './vendor/three.module.min.js';

globalThis.document = {
  createElement() {
    return {
      width: 64,
      height: 64,
      style: {},
      addEventListener() {},
      removeEventListener() {},
      getContext() {
        return new Proxy(
          {},
          {
            get: (_, k) => {
              if (k === 'measureText') return () => ({ width: 40 });
              if (k === 'createImageData' || k === 'getImageData') {
                return (w = 128, h = 128) => ({ data: new Uint8ClampedArray(w * h * 4) });
              }
              return () => ({ addColorStop() {} });
            },
          }
        );
      },
    };
  },
  createElementNS(_, tag) {
    return this.createElement(tag);
  },
  getElementById() {
    return null;
  },
};
globalThis.window = { AudioContext: null, webkitAudioContext: null, addEventListener() {} };
globalThis.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };



const { BuildingEngine } = await import('./js/building.js');
const { SteampunkPropSystem } = await import('./js/steampunk.js');
const { StationCollabStore } = await import('./js/shadows.js');

const ALL_FLOORS = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];
const world = JSON.parse(fs.readFileSync('./data/meta.json', 'utf8'));
world.floors = ALL_FLOORS.map((fid) => JSON.parse(fs.readFileSync(`./data/floor_${fid}.json`, 'utf8')));
const dummyTex = new Proxy({ flyerTextures: [] }, { get(t, k) { return k in t ? t[k] : new THREE.Texture(); } });

const collab = new StationCollabStore();
const building = new BuildingEngine(world, dummyTex);
const props = new SteampunkPropSystem(world, building, dummyTex, collab);

let nextPatchId = 1;

function extractTrianglesAsPatches(root, sourceTag) {
  root.updateMatrixWorld(true);
  const patches = [];
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3();
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nrm = new THREE.Vector3();

  root.traverseVisible((obj) => {
    if (!obj.isMesh || !obj.visible || !obj.geometry) return;
    const geo = obj.geometry;
    const gType = geo.type || '';
    if (/Sphere|Torus|Icosahedron|Dodecahedron|Octahedron|Cone/i.test(gType)) return;
    if (/Cylinder/i.test(gType)) {
      const p = geo.parameters;
      if (p && p.height > 0.035) return;
    }

    const pos = geo.attributes?.position;
    if (!pos || pos.count < 3) return;
    const idx = geo.index;
    const triCount = idx ? idx.count / 3 : Math.floor(pos.count / 3);

    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (mat?.transparent && (mat?.opacity ?? 1) < 0.35) return; // skip faint glass/glow halos
    const hasPolyOffset = Boolean(mat?.polygonOffset && mat?.polygonOffsetFactor < 0);
    const isDoubleSide = mat?.side === THREE.DoubleSide;
    const matColor = mat?.color?.getHexString?.() || '';
    const hasMap = Boolean(mat?.map);

    // For merged BufferGeometry (building walls/floors/trim), split triangles by local 3m spatial cell + plane!
    const isMerged = gType === 'BufferGeometry' && triCount > 2;
    const byKey = new Map();

    for (let t = 0; t < triCount; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      vA.fromBufferAttribute(pos, i0).applyMatrix4(obj.matrixWorld);
      vB.fromBufferAttribute(pos, i1).applyMatrix4(obj.matrixWorld);
      vC.fromBufferAttribute(pos, i2).applyMatrix4(obj.matrixWorld);
      e1.subVectors(vB, vA);
      e2.subVectors(vC, vA);
      nrm.crossVectors(e1, e2);
      const area2 = nrm.length();
      if (area2 < 2e-4) continue;
      nrm.divideScalar(area2);

      let sign = 1;
      if (Math.abs(nrm.x) > 1e-3) { if (nrm.x < 0) sign = -1; }
      else if (Math.abs(nrm.y) > 1e-3) { if (nrm.y < 0) sign = -1; }
      else if (nrm.z < 0) sign = -1;

      const cnX = nrm.x * sign, cnY = nrm.y * sign, cnZ = nrm.z * sign;
      const d = vA.x * cnX + vA.y * cnY + vA.z * cnZ;
      const cellPart = isMerged
        ? `:${Math.floor((vA.x + vB.x + vC.x) / 9)},${Math.floor((vA.z + vB.z + vC.z) / 9)},${Math.round(nrm.x * 10)},${Math.round(nrm.y * 10)},${Math.round(nrm.z * 10)}`
        : `:${Math.round(nrm.x * 10)},${Math.round(nrm.y * 10)},${Math.round(nrm.z * 10)}`;
      const key = `${Math.round(cnX * 40)},${Math.round(cnY * 40)},${Math.round(cnZ * 40)},${Math.round(d * 250)}${cellPart}`;

      let b = byKey.get(key);
      if (!b) {
        b = {
          id: nextPatchId++,
          mesh: obj,
          sourceTag,
          gType,
          hasPolyOffset,
          isDoubleSide,
          matColor,
          hasMap,
          nx: cnX, ny: cnY, nz: cnZ,
          rawNx: nrm.x, rawNy: nrm.y, rawNz: nrm.z,
          dSum: 0, areaSum: 0,
          minX: Infinity, maxX: -Infinity,
          minY: Infinity, maxY: -Infinity,
          minZ: Infinity, maxZ: -Infinity,
        };
        byKey.set(key, b);
      }
      const area = area2 * 0.5;
      b.dSum += d * area;
      b.areaSum += area;
      b.minX = Math.min(b.minX, vA.x, vB.x, vC.x);
      b.maxX = Math.max(b.maxX, vA.x, vB.x, vC.x);
      b.minY = Math.min(b.minY, vA.y, vB.y, vC.y);
      b.maxY = Math.max(b.maxY, vA.y, vB.y, vC.y);
      b.minZ = Math.min(b.minZ, vA.z, vB.z, vC.z);
      b.maxZ = Math.max(b.maxZ, vA.z, vB.z, vC.z);
    }

    for (const b of byKey.values()) {
      if (b.areaSum < 0.003) continue; // >= 30 cm^2
      b.d = b.dSum / b.areaSum;
      patches.push(b);
    }
  });
  return patches;
}

function overlap2D(a, b) {
  const ox = Math.max(0, Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX));
  const oy = Math.max(0, Math.min(a.maxY, b.maxY) - Math.max(a.minY, b.minY));
  const oz = Math.max(0, Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ));
  const ax = Math.abs(a.nx), ay = Math.abs(a.ny), az = Math.abs(a.nz);
  if (ay >= ax && ay >= az) return ox * oz;
  if (ax >= ay && ax >= az) return oy * oz;
  return ox * oy;
}

const findings = [];

for (const fid of ALL_FLOORS) {
  const bf = building.buildFloor(fid);
  const pf = props.buildFloorProps(fid);
  const hull = building.getExteriorHullGroupForFloor(fid);
  const bPatches = extractTrianglesAsPatches(bf.group, 'building');
  const hPatches = hull ? extractTrianglesAsPatches(hull, 'hull') : [];
  const pPatches = extractTrianglesAsPatches(pf.group, 'prop');
  const all = [...bPatches, ...hPatches, ...pPatches];

  // Bucket by quantized canonical normal (0.1) and plane offset d (2 cm buckets, checking neighbor bucket too!)
  const planeBuckets = new Map();
  for (const p of all) {
    const nk = `${Math.round(p.nx * 10)},${Math.round(p.ny * 10)},${Math.round(p.nz * 10)}`;
    const dk = Math.floor(p.d * 40); // 2.5 cm buckets
    for (const off of [0, 1]) {
      const bk = `${nk}:${dk + off}`;
      let arr = planeBuckets.get(bk);
      if (!arr) { arr = []; planeBuckets.set(bk, arr); }
      arr.push(p);
    }
  }

  const seen = new Set();
  for (const arr of planeBuckets.values()) {
    if (arr.length < 2) continue;
    for (let i = 0; i < arr.length; i++) {
      const a = arr[i];
      for (let j = i + 1; j < arr.length; j++) {
        const b = arr[j];
        if (a.mesh === b.mesh) continue;
        if (a.maxX < b.minX - 0.02 || b.maxX < a.minX - 0.02) continue;
        if (a.maxY < b.minY - 0.02 || b.maxY < a.minY - 0.02) continue;
        if (a.maxZ < b.minZ - 0.02 || b.maxZ < a.minZ - 0.02) continue;

        const dot = a.nx * b.nx + a.ny * b.ny + a.nz * b.nz;
        if (dot < 0.994) continue;

        const dd = Math.abs(a.d - b.d);
        const maxThresh = (a.sourceTag !== b.sourceTag) ? 0.012 : 0.004;
        if (dd > maxThresh) continue;

        const rawDot = a.rawNx * b.rawNx + a.rawNy * b.rawNy + a.rawNz * b.rawNz;
        const sameFacing = rawDot > 0.94 || a.isDoubleSide || b.isDoubleSide;
        if (!sameFacing) continue;

        const ov = overlap2D(a, b);
        if (ov < 0.008) continue;

        const sameVisual = !a.hasMap && !b.hasMap && a.matColor === b.matColor;
        if (sameVisual) continue;

        // Account for polygonOffset difference: different polygonOffsetFactor separates coplanar/near-coplanar trim cleanly when >= 0.4mm or distinct factors!
        const poA = a.mesh.material?.polygonOffset ? (a.mesh.material.polygonOffsetFactor || 0) : 0;
        const poB = b.mesh.material?.polygonOffset ? (b.mesh.material.polygonOffsetFactor || 0) : 0;
        if (poA !== poB && (dd >= 0.002 || Math.abs(poA - poB) >= 2)) continue;

        const pairKey = a.id < b.id ? `${a.id}:${b.id}` : `${b.id}:${a.id}`;
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);

        const cx = (Math.max(a.minX, b.minX) + Math.min(a.maxX, b.maxX)) * 0.5;
        const cy = (Math.max(a.minY, b.minY) + Math.min(a.maxY, b.maxY)) * 0.5;
        const cz = (Math.max(a.minZ, b.minZ) + Math.min(a.maxZ, b.maxZ)) * 0.5;
        const rm = building.findRoomAt(fid, cx, cz);

        findings.push({
          floor: fid,
          room: rm?.id || '?',
          kind: `${a.sourceTag}+${b.sourceTag}`,
          ddMm: Number((dd * 1000).toFixed(2)),
          ovArea: Number(ov.toFixed(3)),
          pos: [Number(cx.toFixed(2)), Number(cy.toFixed(2)), Number(cz.toFixed(2))],
          nrm: [Number(a.nx.toFixed(2)), Number(a.ny.toFixed(2)), Number(a.nz.toFixed(2))],
          aInfo: `${a.sourceTag}:${a.gType}(map=${a.hasMap},po=${a.hasPolyOffset},col=${a.matColor})`,
          bInfo: `${b.sourceTag}:${b.gType}(map=${b.hasMap},po=${b.hasPolyOffset},col=${b.matColor})`,
        });
      }
    }
  }
}

findings.sort((x, y) => x.ddMm - y.ddMm || y.ovArea - x.ovArea);
console.log(`Total coplanar/near-coplanar surface findings across all 8 floors: ${findings.length}`);
const byKind = {};
for (const f of findings) byKind[f.kind] = (byKind[f.kind] || 0) + 1;
console.log('Breakdown by kind:', byKind);
for (const f of findings.slice(0, 90)) {
  console.log(JSON.stringify(f));
}
// Optional --out=<path> JSON export (keeps repo working tree clean by default)
const outArg = process.argv.find((a) => a.startsWith("--out=")); if (outArg) fs.writeFileSync(outArg.slice(6), JSON.stringify(findings, null, 2));
process.exit(0);
