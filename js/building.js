// 3D Architectural World Builder for Baker-Porter Hall
// Builds merged, high-FPS Three.js geometry directly from extracted CMU ESIM floorplans:
// - Authentic Hornbostel buff/red brick, Guastavino herringbone ceilings, speckled terrazzo,
//   aged cream plaster + oak wainscoting, reclaimed oak doors with transoms
// - Tall Beaux-Arts brass-mullioned spaceship windows on every exterior wall
// - Famous Baker->Porter gentle corridor slope
// - Double-height vaulted observatory rotunda for the 219 Suite
// - Exact 2D wall collision segments (excluding open doorways/arches) + auto-swinging doors

import * as THREE from '../vendor/three.module.min.js';

// Lightweight fast BufferGeometry merger (no external BufferGeometryUtils needed)
function mergeGeometries(geos) {
  if (!geos || geos.length === 0) return null;
  let totalVerts = 0;
  let totalIdx = 0;
  for (const g of geos) {
    totalVerts += g.attributes.position.count;
    totalIdx += g.index ? g.index.count : g.attributes.position.count;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint32Array(totalIdx);

  let vOff = 0;
  let iOff = 0;
  for (const g of geos) {
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    const count = pos.count;

    positions.set(pos.array, vOff * 3);
    if (norm) normals.set(norm.array, vOff * 3);
    if (uv) uvs.set(uv.array, vOff * 2);

    if (g.index) {
      const idx = g.index.array;
      for (let k = 0; k < idx.length; k++) {
        indices[iOff + k] = idx[k] + vOff;
      }
      iOff += idx.length;
    } else {
      for (let k = 0; k < count; k++) {
        indices[iOff + k] = vOff + k;
      }
      iOff += count;
    }
    vOff += count;
    g.dispose();
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  out.setIndex(new THREE.BufferAttribute(indices, 1));
  return out;
}

// Create a single quad facing (nx, 0, nz) with world-space UV tiling and sloped floor/ceiling heights
function makeSlopedQuad(x1, z1, y1Bot, y1Top, x2, z2, y2Bot, y2Top, nx, nz, uScale = 0.25, vScale = 0.26, uOff = 0, vOff = 0) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const h = ((y1Top - y1Bot) + (y2Top - y2Bot)) * 0.5;
  const g = new THREE.BufferGeometry();
  // Determine winding so cross(p2-p1, up) aligns with (nx, 0, nz)
  const dx = x2 - x1, dz = z2 - z1;
  // Normal of triangle (v0, v1, v2) where v0=(x1,y1Bot,z1), v1=(x2,y2Bot,z2), v2=(x2,y2Top,z2)
  // (v1-v0) x (v2-v0) = (dx, dy, dz) x (0, h, 0) = (-dz*h, 0, dx*h)
  const dot = (-dz) * nx + (dx) * nz;
  const flip = dot < 0;

  const verts = new Float32Array([
    x1, y1Bot, z1,
    x2, y2Bot, z2,
    x2, y2Top, z2,
    x1, y1Top, z1,
  ]);
  const nArr = new Float32Array([
    nx, 0, nz,
    nx, 0, nz,
    nx, 0, nz,
    nx, 0, nz,
  ]);
  const uvArr = new Float32Array([
    uOff, vOff,
    uOff + len * uScale, vOff,
    uOff + len * uScale, vOff + h * vScale,
    uOff, vOff + h * vScale,
  ]);
  const idx = flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
  g.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nArr, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  g.setIndex(idx);
  return g;
}

// Create a box positioned & oriented along a wall segment (for frames, mullions, transoms, pipes)
function makeOrientedBox(cx, cy, cz, w, h, d, angleY) {
  const g = new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Matrix4();
  m.makeRotationY(angleY);
  m.setPosition(cx, cy, cz);
  g.applyMatrix4(m);
  return g;
}

export class BuildingEngine {
  constructor(worldData, textures, { maxLights = 16 } = {}) {
    this.world = worldData;
    this.maxLights = maxLights;
    this.textures = textures;
    this.bounds = worldData.bounds;
    this.materials = this._createMaterials(textures);
    this.doorSignMatCache = new Map();
    this.unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    this.unitPlaneGeo = new THREE.PlaneGeometry(1, 1);
    this.builtFloors = new Map(); // floorId -> { group, colliders, doors, sconces, rooms }
  }

  // Famous Baker-Porter Hall gentle slope: East (Baker Entrance) higher, sloping smoothly down toward Porter West!
  getSlopeY(x) {
    const t = Math.max(0, Math.min(1, (x - this.bounds.minX) / (this.bounds.maxX - this.bounds.minX)));
    return t * this.bounds.slopeTotalY;
  }

  getFloorY(floorId, x) {
    const fl = this.world.floors.find((f) => f.id === floorId);
    const baseY = fl ? fl.baseY : 0;
    return baseY + this.getSlopeY(x);
  }

  _createMaterials(tex) {
    return {
      terrazzoFloor: new THREE.MeshStandardMaterial({
        map: tex.terrazzoMap,
        roughness: 0.42,
        metalness: 0.08,
      }),
      parquetFloor: new THREE.MeshStandardMaterial({
        map: tex.parquetMap,
        roughness: 0.58,
        metalness: 0.04,
      }),
      labFloor: new THREE.MeshStandardMaterial({
        map: tex.labFloorMap,
        roughness: 0.72,
        metalness: 0.14,
      }),
      suite219Floor: new THREE.MeshStandardMaterial({
        map: tex.parquetMap,
        color: '#d8be8f',
        roughness: 0.36,
        metalness: 0.16,
      }),
      guastavinoCeiling: new THREE.MeshStandardMaterial({
        map: tex.guastavinoMap,
        roughness: 0.76,
        metalness: 0.04,
      }),
      roomCeiling: new THREE.MeshStandardMaterial({
        map: tex.plasterWainscotMap,
        color: '#c9bba0',
        roughness: 0.88,
        metalness: 0.02,
      }),
      plasterWall: new THREE.MeshStandardMaterial({
        map: tex.plasterWainscotMap,
        roughness: 0.78,
        metalness: 0.04,
      }),
      sageWall: new THREE.MeshStandardMaterial({
        map: tex.plasterWainscotMap,
        color: '#bfd0c4',
        roughness: 0.78,
        metalness: 0.04,
      }),
      galleryWall: new THREE.MeshStandardMaterial({
        map: tex.plasterWainscotMap,
        color: '#e6e2d8',
        roughness: 0.74,
        metalness: 0.03,
      }),
      crimsonWall: new THREE.MeshStandardMaterial({
        map: tex.plasterWainscotMap,
        color: '#c2948a',
        roughness: 0.80,
        metalness: 0.04,
      }),
      slateWall: new THREE.MeshStandardMaterial({
        map: tex.plasterWainscotMap,
        color: '#b8c3d0',
        roughness: 0.76,
        metalness: 0.05,
      }),
      exteriorBrickWall: new THREE.MeshStandardMaterial({
        map: tex.brickMap,
        roughness: 0.86,
        metalness: 0.04,
        side: THREE.DoubleSide,
      }),
      interiorBrickWall: new THREE.MeshStandardMaterial({
        map: tex.brickMap,
        roughness: 0.86,
        metalness: 0.04,
      }),
      auditoriumWall: new THREE.MeshStandardMaterial({
        map: tex.plasterWainscotMap,
        color: '#b57b72',
        roughness: 0.82,
        metalness: 0.05,
      }),
      suite219Wall: new THREE.MeshStandardMaterial({
        map: tex.guastavinoMap,
        color: '#e8cfa4',
        roughness: 0.62,
        metalness: 0.14,
      }),
      suite219ExtWall: new THREE.MeshStandardMaterial({
        map: tex.guastavinoMap,
        color: '#e8cfa4',
        roughness: 0.62,
        metalness: 0.14,
        side: THREE.DoubleSide,
      }),
      mechanicalWall: new THREE.MeshStandardMaterial({
        map: tex.brassPlateMap,
        color: '#8f7d64',
        roughness: 0.58,
        metalness: 0.52,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
      woodTrim: new THREE.MeshStandardMaterial({
        map: tex.woodDoorMap,
        color: '#8b603b',
        roughness: 0.55,
        metalness: 0.08,
      }),
      brassTrim: new THREE.MeshStandardMaterial({
        map: tex.brassPlateMap,
        color: '#c9a050',
        roughness: 0.35,
        metalness: 0.78,
      }),
      windowGlass: new THREE.MeshPhysicalMaterial({
        color: '#9ecbff',
        transparent: true,
        opacity: 0.14,
        roughness: 0.08,
        metalness: 0.15,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
      slidingDoorGlass: new THREE.MeshPhysicalMaterial({
        color: '#d8e8f2',
        transparent: true,
        opacity: 0.32,
        roughness: 0.18,
        metalness: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      sconceGlow: new THREE.MeshBasicMaterial({
        color: '#ffdf9e',
      }),
      radiatorIron: new THREE.MeshStandardMaterial({
        color: '#46413b',
        roughness: 0.65,
        metalness: 0.68,
      }),
      creamGlazedBrick: new THREE.MeshStandardMaterial({
        map: tex.creamGlazedBrickMap,
        roughness: 0.30,
        metalness: 0.05,
      }),
      creamGlazedBrickDouble: new THREE.MeshStandardMaterial({
        map: tex.creamGlazedBrickMap,
        roughness: 0.30,
        metalness: 0.05,
        side: THREE.DoubleSide,
      }),
      bakerQuarryFloor: new THREE.MeshStandardMaterial({
        map: tex.bakerQuarryTileMap,
        roughness: 0.38,
        metalness: 0.06,
      }),
      entranceMatRunner: new THREE.MeshStandardMaterial({
        color: '#25282b',
        roughness: 0.92,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      darkBronzeMullion: new THREE.MeshStandardMaterial({
        color: '#262927',
        roughness: 0.38,
        metalness: 0.62,
      }),
      corniceStone: new THREE.MeshStandardMaterial({
        map: tex.limestoneMap,
        color: '#bdb5a3',
        roughness: 0.72,
        metalness: 0.04,
        side: THREE.DoubleSide,
      }),
      guastavinoDouble: new THREE.MeshStandardMaterial({
        map: tex.guastavinoMap,
        roughness: 0.74,
        metalness: 0.04,
        side: THREE.DoubleSide,
      }),
      storefrontGlass: new THREE.MeshPhysicalMaterial({
        color: '#dfeff4',
        transparent: true,
        opacity: 0.22,
        roughness: 0.08,
        metalness: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      lunetteGlowGlass: new THREE.MeshStandardMaterial({
        color: '#ffebc2',
        emissive: '#ffcf7c',
        emissiveIntensity: 0.62,
        roughness: 0.28,
        side: THREE.DoubleSide,
      }),
      milkGlassGlobe: new THREE.MeshStandardMaterial({
        color: '#fff5df',
        emissive: '#ffd28a',
        emissiveIntensity: 0.95,
        roughness: 0.24,
      }),
      corkBoard: new THREE.MeshStandardMaterial({
        map: tex.corkMap,
        roughness: 0.92,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
      flyerMats: (tex.flyerTextures || []).map(
        (ft) => new THREE.MeshStandardMaterial({
          map: ft,
          roughness: 0.85,
          metalness: 0.02,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        })
      ),
    };
  }

  _pickFloorMat(room) {
    if (room.is219Suite) return 'suite219Floor';
    if (room.spaceType === 'corridor' || room.spaceType === 'stairway' || room.spaceType === 'food') return 'terrazzoFloor';
    if (room.spaceType === 'lab' || room.spaceType === 'mechanical' || room.spaceType === 'restroom' || room.spaceType === 'utility') return 'labFloor';
    return 'parquetFloor';
  }

  _pickWallMat(room, isExterior) {
    if (room.is219Suite) return isExterior ? 'suite219ExtWall' : 'suite219Wall';
    if (room.spaceType === 'auditorium') return 'auditoriumWall';
    if (room.spaceType === 'mechanical' || room.spaceType === 'telecom') return 'mechanicalWall';
    if (isExterior) return 'exteriorBrickWall';
    const d = (room.dept || '').toLowerCase();
    if (room.spaceType === 'lab' || d.includes('civil') || d.includes('mechanical') || d.includes('electrical')) return 'interiorBrickWall';
    if (d.includes('statistics') || d.includes('social & decision') || d.includes('psychology') || d.includes('neuroscience')) return 'sageWall';
    if (d.includes('architecture') || d.includes('design')) return 'galleryWall';
    if (d.includes('dean') || d.includes('provost') || d.includes('registrar') || d.includes('enrollment')) return 'crimsonWall';
    if (d.includes('languages') || d.includes('cluster') || d.includes('network')) return 'slateWall';
    return 'plasterWall';
  }

  _pickCeilingMat(room) {
    if (room.is219Suite || room.spaceType === 'corridor' || room.spaceType === 'stairway') return 'guastavinoCeiling';
    return 'roomCeiling';
  }

  buildFloor(floorId) {
    if (this.builtFloors.has(floorId)) {
      return this.builtFloors.get(floorId);
    }

    const flObj = this.world.floors.find((f) => f.id === floorId);
    if (!flObj) return null;

    const group = new THREE.Group();
    group.name = `Floor_${floorId}`;
    const baseY = flObj.baseY;
    const defaultH = this.bounds.ceilingHeight;

    const buckets = {};
    const addGeo = (matKey, geo) => {
      if (!geo) return;
      if (!buckets[matKey]) buckets[matKey] = [];
      buckets[matKey].push(geo);
    };

    const rawColliders = []; // { x1, z1, x2, z2, nx, nz, isExt }
    const doorPassages = []; // { x, z, dx, dz, nx, nz, hw, hd }
    const doors = [];        // interactive sliding doors
    const doorDedup = new Set();
    const lightAnchors = []; // positions for warm corridor sconces
    const wallFixtures = []; // { x, z, nx, nz, halfSpan, kind } for corkboards, wall flyers & sconces
    const roomOpenings = new Map(); // room.id -> [{ x, z, width, partnerType, outNx, outNz }]
    let flyerIdx = 0;

    // Step 1: Mirror every interior opening onto its opposing interior wall across the cavity
    // so slightly offset CAD door arcs ALWAYS cut aligned, unobstructed openings through BOTH walls!
    const syncedEdgeOps = flObj.rooms.map((r) =>
      (r.edges || []).map((e) => (e.openings ? e.openings.map((o) => ({ ...o })) : []))
    );

    for (let ri = 0; ri < flObj.rooms.length; ri++) {
      const r = flObj.rooms[ri];
      for (let ei = 0; ei < r.edges.length; ei++) {
        const e = r.edges[ei];
        if (e.exterior || !e.openings || e.openings.length === 0 || e.len < 0.68) continue;
        const L = e.len;
        const edx = (e.x2 - e.x1) / L;
        const edz = (e.z2 - e.z1) / L;
        for (const op of e.openings) {
          const halfW = Math.min(op.width * 0.5, L * 0.46);
          const oStart = Math.max(0.02, op.t * L - halfW);
          const oEnd = Math.min(L - 0.02, op.t * L + halfW);
          const ow = oEnd - oStart;
          if (ow < 0.62) continue;
          const mx = e.x1 + edx * ((oStart + oEnd) * 0.5);
          const mz = e.z1 + edz * ((oStart + oEnd) * 0.5);

          let best = null;
          let bestScore = 999;
          for (let rj = 0; rj < flObj.rooms.length; rj++) {
            if (rj === ri) continue;
            const r2 = flObj.rooms[rj];
            for (let ej = 0; ej < r2.edges.length; ej++) {
              const e2 = r2.edges[ej];
              if (e2.exterior || e2.len < 0.68) continue;
              const opp = e.nx * e2.nx + e.nz * e2.nz;
              if (opp > -0.60) continue;
              const L2 = e2.len;
              const dx2 = (e2.x2 - e2.x1) / L2;
              const dz2 = (e2.z2 - e2.z1) / L2;
              const proj = (mx - e2.x1) * dx2 + (mz - e2.z1) * dz2;
              if (proj < -0.08 || proj > L2 + 0.08) continue;
              const clProj = Math.max(0.05, Math.min(L2 - 0.05, proj));
              const px = e2.x1 + dx2 * clProj;
              const pz = e2.z1 + dz2 * clProj;
              const perp = (px - mx) * e.nx + (pz - mz) * e.nz;
              if (perp < -0.48 || perp > 2.45) continue;
              const lat = Math.abs((px - mx) * edx + (pz - mz) * edz);
              const sc = Math.abs(perp) + lat;
              if (sc < bestScore) {
                bestScore = sc;
                best = { rj, ej, L2, t2: clProj / L2, ow, kind: op.kind };
              }
            }
          }
          if (best) {
            const dstList = syncedEdgeOps[best.rj][best.ej];
            const L2 = best.L2;
            const maxMergeW = (best.kind === 'arch' || best.kind === 'orb_arch') ? 3.85 : 2.30;
            let merged = false;
            for (const exOp of dstList) {
              if (Math.abs(exOp.t - best.t2) * L2 < 0.95) {
                const a0 = Math.max(0.03, Math.min(exOp.t * L2 - exOp.width * 0.5, best.t2 * L2 - best.ow * 0.5));
                const a1 = Math.min(L2 - 0.03, maxMergeW > 2.5 ? Math.max(exOp.t * L2 + exOp.width * 0.5, best.t2 * L2 + best.ow * 0.5) : Math.max(exOp.t * L2 + exOp.width * 0.5, best.t2 * L2 + best.ow * 0.5));
                exOp.t = ((a0 + a1) * 0.5) / L2;
                exOp.width = Math.min(maxMergeW, a1 - a0);
                merged = true;
                break;
              }
            }
            if (!merged) {
              dstList.push({ t: best.t2, width: Math.min(best.ow, L2 - 0.06), kind: best.kind });
            }
          }
        }
      }
    }

    // Step 1b: Ensure opposing corridor-to-corridor junction edges (>= 1.15m) automatically pair via wide open archways
    for (let ri = 0; ri < flObj.rooms.length; ri++) {
      const r1 = flObj.rooms[ri];
      if (r1.spaceType !== 'corridor') continue;
      for (let ei = 0; ei < r1.edges.length; ei++) {
        const e1 = r1.edges[ei];
        if (e1.exterior || e1.len < 1.15) continue;
        const L1 = e1.len;
        const dx1 = (e1.x2 - e1.x1) / L1;
        const dz1 = (e1.z2 - e1.z1) / L1;
        for (let rj = ri + 1; rj < flObj.rooms.length; rj++) {
          const r2 = flObj.rooms[rj];
          if (r2.spaceType !== 'corridor') continue;
          for (let ej = 0; ej < r2.edges.length; ej++) {
            const e2 = r2.edges[ej];
            if (e2.exterior || e2.len < 1.15) continue;
            if (e1.nx * e2.nx + e1.nz * e2.nz > -0.65) continue;
            const p0 = (e2.x1 - e1.x1) * dx1 + (e2.z1 - e1.z1) * dz1;
            const p1 = (e2.x2 - e1.x1) * dx1 + (e2.z2 - e1.z1) * dz1;
            const ov0 = Math.max(0.06, Math.min(p0, p1));
            const ov1 = Math.min(L1 - 0.06, Math.max(p0, p1));
            const ovW = ov1 - ov0;
            if (ovW < 1.00) continue;
            const mid1 = (ov0 + ov1) * 0.5;
            const mx1 = e1.x1 + dx1 * mid1;
            const mz1 = e1.z1 + dz1 * mid1;
            const L2 = e2.len;
            const dx2 = (e2.x2 - e2.x1) / L2;
            const dz2 = (e2.z2 - e2.z1) / L2;
            const mid2 = Math.max(0.06, Math.min(L2 - 0.06, (mx1 - e2.x1) * dx2 + (mz1 - e2.z1) * dz2));
            const mx2 = e2.x1 + dx2 * mid2;
            const mz2 = e2.z1 + dz2 * mid2;
            const perp = (mx2 - mx1) * e1.nx + (mz2 - mz1) * e1.nz;
            if (perp < -0.20 || perp > 2.25) continue;
            const archW = Math.min(3.85, ovW - 0.04);
            syncedEdgeOps[ri][ei].push({ t: mid1 / L1, width: archW, kind: 'arch' });
            syncedEdgeOps[rj][ej].push({ t: mid2 / L2, width: archW, kind: 'arch' });
          }
        }
      }
    }

    // Step 2: Merge overlapping intervals per edge and index all interior openings
    const allInteriorOps = [];
    const mergedEdgeIntervals = flObj.rooms.map(() => []);
    for (let ri = 0; ri < flObj.rooms.length; ri++) {
      const r = flObj.rooms[ri];
      const rH = r.is219Suite ? 7.6 : (r.spaceType === 'auditorium' ? 5.2 : defaultH);
      for (let ei = 0; ei < r.edges.length; ei++) {
        const e = r.edges[ei];
        if (e.exterior || e.len < 0.01) {
          mergedEdgeIntervals[ri].push([]);
          continue;
        }
        const L = e.len;
        const edx = (e.x2 - e.x1) / L;
        const edz = (e.z2 - e.z1) / L;
        const iv = [];
        for (const op of syncedEdgeOps[ri][ei]) {
          const halfW = Math.min(op.width * 0.5, L * 0.47);
          const s0 = Math.max(0.02, op.t * L - halfW);
          const s1 = Math.min(L - 0.02, op.t * L + halfW);
          if (s1 - s0 >= 0.62) iv.push({ s0, s1, kind: op.kind });
        }
        iv.sort((a, b) => a.s0 - b.s0);
        const merged = [];
        for (const item of iv) {
          if (merged.length > 0 && item.s0 <= merged[merged.length - 1].s1 + 0.12) {
            merged[merged.length - 1].s1 = Math.max(merged[merged.length - 1].s1, item.s1);
          } else {
            merged.push({ ...item });
          }
        }
        mergedEdgeIntervals[ri].push(merged);
        for (const m of merged) {
          const midS = (m.s0 + m.s1) * 0.5;
          const opId = allInteriorOps.length;
          m.opId = opId;
          allInteriorOps.push({
            id: opId,
            ri,
            ei,
            s0: m.s0,
            s1: m.s1,
            roomH: rH,
            x: e.x1 + edx * midS,
            z: e.z1 + edz * midS,
            width: m.s1 - m.s0,
            nx: e.nx,
            nz: e.nz,
            kind: m.kind,
          });
        }
      }
    }

    // Step 2b: Strict 1-to-1 mutual pairing across opposing walls!
    // Guarantees Side A opens an interval IF AND ONLY IF Side B opens its matching counterpart
    // (eliminating all one-way openings while deduplicating close alcove doors on the same room pair).
    const allPairCands = [];
    for (let i = 0; i < allInteriorOps.length; i++) {
      const opA = allInteriorOps[i];
      const eA = flObj.rooms[opA.ri].edges[opA.ei];
      const dxA = (eA.x2 - eA.x1) / eA.len;
      const dzA = (eA.z2 - eA.z1) / eA.len;
      for (let j = i + 1; j < allInteriorOps.length; j++) {
        const opB = allInteriorOps[j];
        if (opB.ri === opA.ri) continue;
        if (opA.nx * opB.nx + opA.nz * opB.nz > -0.58) continue;
        const perpA = (opB.x - opA.x) * opA.nx + (opB.z - opA.z) * opA.nz;
        if (perpA < -0.48 || perpA > 2.90) continue;
        const perpB = (opA.x - opB.x) * opB.nx + (opA.z - opB.z) * opB.nz;
        if (perpB < -0.48 || perpB > 2.90) continue;

        const pMidOnA = (opB.x - eA.x1) * dxA + (opB.z - eA.z1) * dzA;
        const ovStartA = Math.max(opA.s0, pMidOnA - opB.width * 0.5);
        const ovEndA = Math.min(opA.s1, pMidOnA + opB.width * 0.5);
        if (ovEndA - ovStartA < 0.58) continue;

        const eB = flObj.rooms[opB.ri].edges[opB.ei];
        const dxB = (eB.x2 - eB.x1) / eB.len;
        const dzB = (eB.z2 - eB.z1) / eB.len;
        const pMidOnB = (opA.x - eB.x1) * dxB + (opA.z - eB.z1) * dzB;
        const ovStartB = Math.max(opB.s0, pMidOnB - opA.width * 0.5);
        const ovEndB = Math.min(opB.s1, pMidOnB + opA.width * 0.5);
        if (ovEndB - ovStartB < 0.58) continue;

        const rA = flObj.rooms[opA.ri];
        const rB = flObj.rooms[opB.ri];
        const bothCorr = rA.spaceType === 'corridor' && rB.spaceType === 'corridor';
        const effKind = bothCorr
          ? 'arch'
          : ((opA.kind === 'door' || opB.kind === 'door')
              ? 'door'
              : ((opA.kind === 'orb_arch' || opB.kind === 'orb_arch') ? 'orb_arch' : 'arch'));

        const perp = Math.max(0.0, (perpA + perpB) * 0.5);
        const dist = Math.hypot(opB.x - opA.x, opB.z - opA.z);
        allPairCands.push({
          opA,
          opB,
          ovStartA,
          ovEndA,
          ovStartB,
          ovEndB,
          perp,
          dist,
          effKind,
          bothCorr,
        });
      }
    }

    allPairCands.sort((a, b) => (a.perp + a.dist * 0.35) - (b.perp + b.dist * 0.35));

    const pairedOpIds = new Set();
    const pairDoorCenters = new Map();
    const pairedMatchByOpId = new Map();

    for (const c of allPairCands) {
      const { opA, opB, ovStartA, ovEndA, ovStartB, ovEndB, perp, effKind, bothCorr } = c;
      if (pairedOpIds.has(opA.id) || pairedOpIds.has(opB.id)) continue;

      const tx = (opA.x + opB.x) * 0.5;
      const tz = (opA.z + opB.z) * 0.5;
      if (effKind === 'door') {
        const pk = `${Math.min(opA.ri, opB.ri)}_${Math.max(opA.ri, opB.ri)}`;
        const prev = pairDoorCenters.get(pk) || [];
        if (prev.some(([kx, kz]) => Math.hypot(tx - kx, tz - kz) < 1.45)) continue;
        prev.push([tx, tz]);
        pairDoorCenters.set(pk, prev);
      }

      pairedOpIds.add(opA.id);
      pairedOpIds.add(opB.id);
      pairedMatchByOpId.set(opA.id, { pop: opB, ovStart: ovStartA, ovEnd: ovEndA, perp, effKind, bothCorr });
      pairedMatchByOpId.set(opB.id, { pop: opA, ovStart: ovStartB, ovEnd: ovEndB, perp, effKind, bothCorr });
    }

    for (let ri = 0; ri < flObj.rooms.length; ri++) {
      const room = flObj.rooms[ri];
      const pts = room.polygon;
      if (!pts || pts.length < 3) continue;

      const roomH = room.is219Suite ? 7.6 : (room.spaceType === 'auditorium' ? 5.2 : defaultH);

      // 1. Floor & Ceiling Polygon Geometry (using Three.Shape triangulation, then applying slopeY!)
      const shape = new THREE.Shape();
      shape.moveTo(pts[0][0], -pts[0][1]); // Shape is in XY; rotateX(-PI/2) maps (x, y) -> (x, 0, -y)
      for (let i = 1; i < pts.length; i++) {
        shape.lineTo(pts[i][0], -pts[i][1]);
      }
      shape.closePath();
      if (room.holes) {
        for (const hPts of room.holes) {
          if (!hPts || hPts.length < 3) continue;
          const hPath = new THREE.Path();
          hPath.moveTo(hPts[0][0], -hPts[0][1]);
          for (let i = 1; i < hPts.length; i++) {
            hPath.lineTo(hPts[i][0], -hPts[i][1]);
          }
          hPath.closePath();
          shape.holes.push(hPath);
        }
      }

      // Micro-offset corridors vs rooms by 6mm so overlapping CAD threshold polygons never Z-fight
      const floorBias = room.spaceType === 'corridor' ? 0.006 : 0.0;
      const ceilBias = room.spaceType === 'corridor' ? -0.006 : 0.0;

      // Floor slab
      const floorGeo = new THREE.ShapeGeometry(shape);
      floorGeo.rotateX(-Math.PI / 2);
      const fPos = floorGeo.attributes.position;
      const fUv = floorGeo.attributes.uv;
      for (let i = 0; i < fPos.count; i++) {
        const vx = fPos.getX(i);
        const vz = fPos.getZ(i);
        fPos.setY(i, baseY + this.getSlopeY(vx) + floorBias);
        fUv.setXY(i, vx * 0.34, vz * 0.34);
      }
      floorGeo.computeVertexNormals();
      if (floorId === '1' && room.id === '176' && floorGeo.index) {
        // Split Baker East Entrance Foyer (x >= 135.33) onto red terracotta quarry tiles, west spine onto terrazzo!
        const fIdx = floorGeo.index.array;
        const westIdx = [];
        const eastIdx = [];
        for (let i = 0; i < fIdx.length; i += 3) {
          const i0 = fIdx[i], i1 = fIdx[i + 1], i2 = fIdx[i + 2];
          const avgX = (fPos.getX(i0) + fPos.getX(i1) + fPos.getX(i2)) / 3;
          const avgZ = (fPos.getZ(i0) + fPos.getZ(i1) + fPos.getZ(i2)) / 3;
          if (avgX >= 135.33 && avgZ >= -6.8 && avgZ <= 2.5) {
            eastIdx.push(i0, i1, i2);
          } else {
            westIdx.push(i0, i1, i2);
          }
        }
        if (westIdx.length > 0) {
          const wg = floorGeo.clone();
          wg.setIndex(westIdx);
          addGeo('terrazzoFloor', wg);
        }
        if (eastIdx.length > 0) {
          const eg = floorGeo.clone();
          eg.setIndex(eastIdx);
          addGeo('bakerQuarryFloor', eg);
        }
      } else {
        addGeo(this._pickFloorMat(room), floorGeo);
      }

      // Ceiling slab (flipped downward normal)
      const ceilGeo = new THREE.ShapeGeometry(shape);
      ceilGeo.rotateX(Math.PI / 2);
      const cPos = ceilGeo.attributes.position;
      const cUv = ceilGeo.attributes.uv;
      for (let i = 0; i < cPos.count; i++) {
        const vx = cPos.getX(i);
        const vz = -cPos.getZ(i);
        cPos.setZ(i, vz);
        cPos.setY(i, baseY + this.getSlopeY(vx) + roomH + ceilBias);
        cUv.setXY(i, vx * 0.32, vz * 0.32);
      }
      // Flip triangle winding after Z negation so normal points downward (-Y)
      const cIdx = ceilGeo.index.array;
      const keptCeilIdx = [];
      const omitBakerVaultCeil =
        (floorId === '1' && room.id === '176') ||
        (floorId === '2' && room.id === '275');
      for (let i = 0; i < cIdx.length; i += 3) {
        const i0 = cIdx[i], i1 = cIdx[i + 2], i2 = cIdx[i + 1];
        if (omitBakerVaultCeil) {
          const maxVx = Math.max(cPos.getX(i0), cPos.getX(i1), cPos.getX(i2));
          const avgVz = (cPos.getZ(i0) + cPos.getZ(i1) + cPos.getZ(i2)) / 3;
          // Open the Baker East Double-Height Guastavino Barrel Vault & Balcony Bridge (x > 135.25)!
          if (maxVx > 135.30 && avgVz > -6.65 && avgVz < 2.35) continue;
        }
        keptCeilIdx.push(i0, i1, i2);
      }
      if (keptCeilIdx.length > 0) {
        ceilGeo.setIndex(keptCeilIdx);
        ceilGeo.computeVertexNormals();
        addGeo(this._pickCeilingMat(room), ceilGeo);
      }

      // 2. Walls (Exterior with tall Beaux-Arts Spaceship Windows, Interior with Doorways & Archways)
      const baseWallMat = this._pickWallMat(room, false);
      const extWallMat = this._pickWallMat(room, true);

      for (let ei = 0; ei < room.edges.length; ei++) {
        const edge = room.edges[ei];
        const nextEdge = room.edges[(ei + 1) % room.edges.length];
        const { x1, z1, x2, z2, len, exterior, openings } = edge;
        const eMidX = (x1 + x2) * 0.5;
        const eMidZ = (z1 + z2) * 0.5;
        const isBakerFoyer1 = floorId === '1' && room.id === '176' && eMidX > 135.25 && eMidZ > -6.8 && eMidZ < 2.5;
        const wallMat = isBakerFoyer1 ? 'creamGlazedBrick' : baseWallMat;

        // East Baker Entrance grand arched window/vestibule (Floor 1) & Balcony Overlook parapet (Floor 2)
        const isBakerEastPortal1 =
          floorId === '1' &&
          room.id === '176' &&
          x1 > 153.25 &&
          x2 > 153.25 &&
          Math.min(z1, z2) > -5.68 &&
          Math.max(z1, z2) < 1.82;
        const isBakerBalconyEdge2 =
          floorId === '2' &&
          room.id === '275' &&
          x1 > 138.88 &&
          x2 > 138.88 &&
          Math.min(z1, z2) >= -5.78 &&
          Math.max(z1, z2) <= 1.65;
        // Full-height dark-bronze mullioned glass storefronts for Philosophy (BH 161) & Dietrich Advising (BH 160)!
        const isStorefrontFoyerSide =
          floorId === '1' &&
          room.id === '176' &&
          eMidX > 144.15 &&
          eMidX < 149.90 &&
          (eMidZ < -5.65 || eMidZ > 1.35);
        const isStorefrontRoomSide =
          floorId === '1' &&
          ((room.id === '161' && eMidX > 144.40 && eMidX < 149.70 && eMidZ > -7.02) ||
           (room.id === '160' && eMidX > 144.40 && eMidX < 149.70 && eMidZ < 1.85));

        // Seal any missing short polygon jog (< 0.50m) dropped during CAD extraction so ZERO vertical wall slits exist!
        if (nextEdge && !isBakerEastPortal1 && !isBakerBalconyEdge2 && !isStorefrontRoomSide) {
          const gapDx = nextEdge.x1 - x2;
          const gapDz = nextEdge.z1 - z2;
          const gapLen = Math.hypot(gapDx, gapDz);
          if (gapLen > 0.004 && gapLen < 0.50) {
            let gInx = -gapDz / gapLen;
            let gInz = gapDx / gapLen;
            const gmx = (x2 + nextEdge.x1) * 0.5;
            const gmz = (z2 + nextEdge.z1) * 0.5;
            if (!this.pointInPoly(gmx + gInx * 0.02, gmz + gInz * 0.02, pts) &&
                this.pointInPoly(gmx - gInx * 0.02, gmz - gInz * 0.02, pts)) {
              gInx = -gInx;
              gInz = -gInz;
            }
            const gy1 = baseY + this.getSlopeY(x2);
            const gy2 = baseY + this.getSlopeY(nextEdge.x1);
            const gapMat = (exterior || nextEdge.exterior) ? extWallMat : wallMat;
            addGeo(
              gapMat,
              makeSlopedQuad(x2, z2, gy1, gy1 + roomH, nextEdge.x1, nextEdge.z1, gy2, gy2 + roomH, gInx, gInz, 0.26, 1.0 / roomH)
            );
            rawColliders.push({
              x1: x2,
              z1: z2,
              x2: nextEdge.x1,
              z2: nextEdge.z1,
              nx: gInx,
              nz: gInz,
              isExt: Boolean(exterior || nextEdge.exterior),
            });
          }
        }

        if (len < 0.002) continue;
        // Inward normal (facing INTO the room so player sees the wall!)
        let inx = -edge.nx;
        let inz = -edge.nz;
        if (len < 0.40) {
          const emx = (x1 + x2) * 0.5;
          const emz = (z1 + z2) * 0.5;
          if (!this.pointInPoly(emx + inx * 0.025, emz + inz * 0.025, pts) &&
              this.pointInPoly(emx - inx * 0.025, emz - inz * 0.025, pts)) {
            inx = -inx;
            inz = -inz;
          }
        }
        const dx = (x2 - x1) / len;
        const dz = (z2 - z1) / len;
        const angleY = Math.atan2(-dz, dx);

        const yAt = (t) => baseY + this.getSlopeY(x1 + (x2 - x1) * t);

        if (isBakerEastPortal1 || isBakerBalconyEdge2) {
          // Keep solid 2D wall/parapet collision, while _buildBakerEastAtrium constructs the custom 2-story arched fanlight & Floor 2 balcony!
          rawColliders.push({ x1, z1, x2, z2, nx: inx, nz: inz, isExt: true });
          continue;
        }

        if (exterior) {
          // EXTERIOR WALL — Always collides solid, and carves HUGE tall Beaux-Arts spaceship windows!
          rawColliders.push({ x1, z1, x2, z2, nx: inx, nz: inz, isExt: true });
          if (isBakerFoyer1) {
            // Side exterior returns in the Baker Entrance Foyer are solid cream glazed brick up to the stone cornice
            addGeo(
              'creamGlazedBrick',
              makeSlopedQuad(x1, z1, yAt(0), yAt(0) + roomH, x2, z2, yAt(1), yAt(1) + roomH, inx, inz, 0.32, 0.32)
            );
            continue;
          }

          const isBakerEntrancePortal =
            floorId === '1' &&
            x1 > this.world.spawn.x - 1.5 &&
            x2 > this.world.spawn.x - 1.5 &&
            Math.abs((z1 + z2) * 0.5 - this.world.spawn.z) < 5.5;

          if (len >= 1.35) {
            // Divide into tall dramatic viewport bays (2.1m - 2.6m wide!)
            const bayCount = Math.max(1, Math.floor((len - 0.35) / 2.25));
            const baySpan = (len - 0.4) / bayCount;
            const sillH = isBakerEntrancePortal ? 0.25 : 0.72;
            const winTop = Math.min(roomH - 0.32, isBakerEntrancePortal ? 3.55 : (room.is219Suite ? 5.6 : 3.38));

            // Full-length bottom wainscot/sill wall & top lintel wall
            addGeo(
              extWallMat,
              makeSlopedQuad(x1, z1, yAt(0), yAt(0) + sillH, x2, z2, yAt(1), yAt(1) + sillH, inx, inz, 0.35, 0.35)
            );
            addGeo(
              extWallMat,
              makeSlopedQuad(x1, z1, yAt(0) + winTop, yAt(0) + roomH, x2, z2, yAt(1) + winTop, yAt(1) + roomH, inx, inz, 0.35, 0.35)
            );

            let cursor = 0;
            for (let b = 0; b < bayCount; b++) {
              const winStart = 0.2 + b * baySpan + 0.14;
              const winEnd = 0.2 + (b + 1) * baySpan - 0.14;
              const t0 = cursor / len;
              const t1 = winStart / len;
              const t2 = winEnd / len;

              // Solid masonry pier before this window
              if (winStart - cursor > 0.002) {
                addGeo(
                  extWallMat,
                  makeSlopedQuad(
                    x1 + dx * cursor, z1 + dz * cursor, yAt(t0) + sillH, yAt(t0) + winTop,
                    x1 + dx * winStart, z1 + dz * winStart, yAt(t1) + sillH, yAt(t1) + winTop,
                    inx, inz, 0.35, 0.35
                  )
                );
              }

              // Window bay: deep brass sill, brass header, vertical astragal mullion, translucent tinted starship glass!
              const wMid = (winStart + winEnd) * 0.5;
              const wWidth = winEnd - winStart;
              const tm = wMid / len;
              const wyBase = yAt(tm);
              const wx = x1 + dx * wMid - inx * 0.06;
              const wz = z1 + dz * wMid - inz * 0.06;

              // Brass window sill & header
              addGeo('brassTrim', makeOrientedBox(wx, wyBase + sillH, wz, wWidth + 0.12, 0.09, 0.24, angleY));
              addGeo('brassTrim', makeOrientedBox(wx, wyBase + winTop, wz, wWidth + 0.12, 0.10, 0.24, angleY));
              // Center vertical brass mullion & horizontal transom bar (Victorian observatory style!)
              addGeo('brassTrim', makeOrientedBox(wx, wyBase + (sillH + winTop) * 0.5, wz, 0.065, winTop - sillH, 0.16, angleY));
              addGeo('brassTrim', makeOrientedBox(wx, wyBase + sillH + (winTop - sillH) * 0.68, wz, wWidth, 0.055, 0.14, angleY));
              // Side brass jambs
              for (const s of [winStart, winEnd]) {
                const ts = s / len;
                addGeo('brassTrim', makeOrientedBox(x1 + dx * s - inx * 0.05, yAt(ts) + (sillH + winTop) * 0.5, z1 + dz * s - inz * 0.05, 0.07, winTop - sillH, 0.20, angleY));
              }

              // Authentic Baker-Porter cast-iron ribbed radiator tucked under perimeter windows!
              if (!isBakerEntrancePortal && wWidth >= 1.2 && b % 2 === 0) {
                const radX = x1 + dx * wMid + inx * 0.14;
                const radZ = z1 + dz * wMid + inz * 0.14;
                addGeo('radiatorIron', makeOrientedBox(radX, wyBase + 0.34, radZ, Math.min(1.05, wWidth * 0.65), 0.56, 0.16, angleY));
                addGeo('brassTrim', makeOrientedBox(radX, wyBase + 0.63, radZ, Math.min(1.10, wWidth * 0.68), 0.04, 0.18, angleY));
              }

              // Translucent viewport glass pane
              addGeo(
                'windowGlass',
                makeSlopedQuad(
                  x1 + dx * winStart - inx * 0.06, z1 + dz * winStart - inz * 0.06, yAt(t1) + sillH, yAt(t1) + winTop,
                  x1 + dx * winEnd - inx * 0.06, z1 + dz * winEnd - inz * 0.06, yAt(t2) + sillH, yAt(t2) + winTop,
                  inx, inz, 1, 1
                )
              );

              cursor = winEnd;
            }
            // Trailing masonry pier
            if (len - cursor > 0.002) {
              const tc = cursor / len;
              addGeo(
                extWallMat,
                makeSlopedQuad(
                  x1 + dx * cursor, z1 + dz * cursor, yAt(tc) + sillH, yAt(tc) + winTop,
                  x2, z2, yAt(1) + sillH, yAt(1) + winTop,
                  inx, inz, 0.35, 0.35
                )
              );
            }
          } else {
            // Short exterior corner wall
            addGeo(
              extWallMat,
              makeSlopedQuad(x1, z1, yAt(0), yAt(0) + roomH, x2, z2, yAt(1), yAt(1) + roomH, inx, inz, 0.35, 0.35)
            );
          }
        } else {
          // INTERIOR WALL — Special soaring open brass colonnade inside the 219 Suite Orb Sanctuary!
          const neighborRoom = edge.neighbor != null ? flObj.rooms[edge.neighbor] : null;
          if (room.is219Suite && neighborRoom && neighborRoom.is219Suite) {
            // Leave the 219 Suite open around the Massive Glowing Orb while sealing floor/ceiling/corner seams!
            const archTop = 5.65;
            addGeo(
              'suite219Wall',
              makeSlopedQuad(x1, z1, yAt(0) + archTop, yAt(0) + roomH, x2, z2, yAt(1) + archTop, yAt(1) + roomH, inx, inz, 0.25, 0.25)
            );
            const mx219 = (x1 + x2) * 0.5 + edge.nx * 0.11;
            const mz219 = (z1 + z2) * 0.5 + edge.nz * 0.11;
            const my219 = yAt(0.5);
            addGeo('brassTrim', makeOrientedBox(mx219, my219 + archTop, mz219, len + 0.12, 0.18, 0.38, angleY));
            addGeo('suite219Floor', makeOrientedBox(mx219, my219 - 0.025, mz219, len + 0.20, 0.05, 0.44, angleY));
            addGeo('guastavinoCeiling', makeOrientedBox(mx219, my219 + roomH + 0.025, mz219, len + 0.20, 0.06, 0.44, angleY));
            addGeo('brassTrim', makeOrientedBox(x1 + edge.nx * 0.11, yAt(0) + roomH * 0.5, z1 + edge.nz * 0.11, 0.22, roomH, 0.38, angleY));
            continue;
          }

          // Split around strictly mutual 1-to-1 paired doorway / archway openings!
          const edgeIntervals = mergedEdgeIntervals[ri][ei] || [];
          const spans = [];
          let cur = 0;

          for (const iv of edgeIntervals) {
            const match = iv.opId != null ? pairedMatchByOpId.get(iv.opId) : null;
            if (!match) continue;
            const oStart = Math.max(cur + 0.01, match.ovStart);
            const oEnd = Math.min(len - 0.01, match.ovEnd);
            if (oEnd - oStart < 0.56) continue;

            const { pop: partner, perp: perpDist, effKind, bothCorr } = match;
            if (oStart - cur > 0.002) {
              spans.push({ s: cur, e: oStart, solid: true });
            }
            spans.push({
              s: oStart,
              e: oEnd,
              solid: false,
              kind: effKind,
              bothCorr: Boolean(bothCorr),
              perpDist,
              sharedRoomH: Math.min(roomH, partner.roomH),
              partnerRi: partner.ri,
              partnerX: partner.x,
              partnerZ: partner.z,
              partnerNx: partner.nx,
              partnerNz: partner.nz,
            });
            cur = oEnd;
          }
          if (len - cur > 0.002) {
            spans.push({ s: cur, e: len, solid: true });
          }

          for (const sp of spans) {
            const ts = sp.s / len;
            const te = sp.e / len;
            const sx = x1 + dx * sp.s, sz = z1 + dz * sp.s;
            const ex = x1 + dx * sp.e, ez = z1 + dz * sp.e;

            if (sp.solid) {
              if (isStorefrontFoyerSide || isStorefrontRoomSide) {
                // Dark-bronze & clear-glass storefront wall (kickplate 0..0.36m, clear mullioned glass 0.36..3.88m, top header 3.88..4.20m)
                rawColliders.push({ x1: sx, z1: sz, x2: ex, z2: ez, nx: inx, nz: inz, isExt: false });
                addGeo(
                  'darkBronzeMullion',
                  makeSlopedQuad(sx, sz, yAt(ts), yAt(ts) + 0.36, ex, ez, yAt(te), yAt(te) + 0.36, inx, inz, 0.25, 0.25)
                );
                addGeo(
                  wallMat,
                  makeSlopedQuad(sx, sz, yAt(ts) + 3.88, yAt(ts) + roomH, ex, ez, yAt(te) + 3.88, yAt(te) + roomH, inx, inz, 0.26, 0.26)
                );
                if (isStorefrontFoyerSide && (sp.e - sp.s) >= 0.25) {
                  const sfLen = sp.e - sp.s;
                  const sfMidX = (sx + ex) * 0.5;
                  const sfMidZ = (sz + ez) * 0.5;
                  const sfY = yAt((ts + te) * 0.5);
                  addGeo(
                    'storefrontGlass',
                    makeSlopedQuad(sx, sz, yAt(ts) + 0.36, yAt(ts) + 3.88, ex, ez, yAt(te) + 0.36, yAt(te) + 3.88, inx, inz, 1, 1)
                  );
                  // Horizontal dark-bronze transom & muntin bars (matching Photos 1, 3, 4!)
                  for (const barH of [0.38, 1.82, 2.58, 3.24, 3.86]) {
                    addGeo('darkBronzeMullion', makeOrientedBox(sfMidX, sfY + barH, sfMidZ, sfLen + 0.04, 0.055, 0.14, angleY));
                  }
                  const vPosts = Math.max(1, Math.round(sfLen / 0.85));
                  for (let vp = 0; vp <= vPosts; vp++) {
                    const f = vp / vPosts;
                    const vx = sx + (ex - sx) * f;
                    const vz = sz + (ez - sz) * f;
                    const vy = yAt(ts + (te - ts) * f);
                    addGeo('darkBronzeMullion', makeOrientedBox(vx, vy + 2.12, vz, 0.055, 3.54, 0.14, angleY));
                  }
                }
                continue;
              }

              addGeo(
                wallMat,
                makeSlopedQuad(sx, sz, yAt(ts), yAt(ts) + roomH, ex, ez, yAt(te), yAt(te) + roomH, inx, inz, 0.26, 1.0 / roomH)
              );
              rawColliders.push({ x1: sx, z1: sz, x2: ex, z2: ez, nx: inx, nz: inz, isExt: false });

              // Periodically anchor corridor sconces, structural pilasters, cork bulletin boards & CMU club posters
              if (room.spaceType === 'corridor' && !isBakerFoyer1 && (sp.e - sp.s) >= 2.8) {
                const segLen = sp.e - sp.s;
                const count = Math.max(1, Math.floor(segLen / 10.5));
                for (let k = 0; k < count; k++) {
                  const frac = (k + 0.5) / count;
                  const lx = sx + (ex - sx) * frac + inx * 0.14;
                  const lz = sz + (ez - sz) * frac + inz * 0.14;
                  const ly = baseY + this.getSlopeY(lx) + 2.55;
                  lightAnchors.push({ x: lx, y: ly, z: lz, nx: inx, nz: inz });
                  wallFixtures.push({ x: sx + (ex - sx) * frac, z: sz + (ez - sz) * frac, nx: inx, nz: inz, halfSpan: 0.20, kind: 'sconce' });
                  addGeo('brassTrim', makeOrientedBox(lx - inx * 0.055, ly - 0.08, lz - inz * 0.055, 0.14, 0.30, 0.15, angleY));
                  const bulb = new THREE.SphereGeometry(0.09, 8, 6);
                  bulb.translate(lx + inx * 0.04, ly + 0.06, lz + inz * 0.04);
                  addGeo('sconceGlow', bulb);

                  // Cork bulletin boards & pinned CMU student group posters (offset cleanly off wall, never colliding with sconces)
                  if (this.materials.flyerMats.length > 0 && segLen >= 3.2) {
                    const fx = sx + (ex - sx) * frac + inx * 0.04;
                    const fz = sz + (ez - sz) * frac + inz * 0.04;
                    const fy = baseY + this.getSlopeY(fx) + 1.62;
                    const faceYaw = Math.atan2(inx, inz);

                    if (flyerIdx % 3 === 0 && segLen >= 4.2) {
                      wallFixtures.push({ x: fx, z: fz, nx: inx, nz: inz, halfSpan: 1.05, kind: 'corkboard' });
                      addGeo('woodTrim', makeOrientedBox(fx, fy, fz, 1.88, 1.12, 0.06, angleY));
                      addGeo('corkBoard', makeOrientedBox(fx + inx * 0.025, fy, fz + inz * 0.025, 1.74, 0.98, 0.04, angleY));
                      for (const off of [-0.52, 0.0, 0.52]) {
                        const fm = this.materials.flyerMats[flyerIdx % this.materials.flyerMats.length];
                        flyerIdx++;
                        const fmMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), fm);
                        fmMesh.position.set(
                          fx + dx * off + inx * 0.056,
                          fy + (off === 0 ? 0.04 : -0.03),
                          fz + dz * off + inz * 0.056
                        );
                        fmMesh.rotation.y = faceYaw;
                        fmMesh.rotation.z = (off * 0.09) + ((flyerIdx % 3) - 1) * 0.03;
                        group.add(fmMesh);
                      }
                    } else {
                      const sFrac = segLen >= 4.2 ? Math.min(0.86, frac + 0.16) : frac;
                      const sfx = sx + (ex - sx) * sFrac + inx * 0.022;
                      const sfz = sz + (ez - sz) * sFrac + inz * 0.022;
                      const sfy = baseY + this.getSlopeY(sfx) + 1.62;
                      wallFixtures.push({ x: sfx, z: sfz, nx: inx, nz: inz, halfSpan: 0.30, kind: 'flyer' });
                      const fm = this.materials.flyerMats[flyerIdx % this.materials.flyerMats.length];
                      flyerIdx++;
                      const fmMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.58), fm);
                      fmMesh.position.set(sfx, sfy, sfz);
                      fmMesh.rotation.y = faceYaw;
                      fmMesh.rotation.z = ((flyerIdx % 5) - 2) * 0.025;
                      group.add(fmMesh);
                    }
                  }
                }
              }
            } else {
              // Opening! Add transom header above opening + full-depth watertight doorway/archway casing tunnel
              const capH = sp.sharedRoomH || roomH;
              const openH = sp.kind === 'orb_arch' ? Math.min(capH - 0.35, 4.8) : (sp.kind === 'arch' ? Math.min(capH - 0.35, 3.35) : 2.58);
              if (isStorefrontFoyerSide || isStorefrontRoomSide) {
                addGeo(
                  wallMat,
                  makeSlopedQuad(sx, sz, yAt(ts) + 3.88, yAt(ts) + roomH, ex, ez, yAt(te) + 3.88, yAt(te) + roomH, inx, inz, 0.26, 0.26)
                );
                if (isStorefrontFoyerSide) {
                  const sfLen = sp.e - sp.s;
                  const sfMidX = (sx + ex) * 0.5;
                  const sfMidZ = (sz + ez) * 0.5;
                  const sfY = yAt((ts + te) * 0.5);
                  addGeo(
                    'storefrontGlass',
                    makeSlopedQuad(sx, sz, yAt(ts) + openH, yAt(ts) + 3.88, ex, ez, yAt(te) + openH, yAt(te) + 3.88, inx, inz, 1, 1)
                  );
                  for (const barH of [3.24, 3.86]) {
                    addGeo('darkBronzeMullion', makeOrientedBox(sfMidX, sfY + barH, sfMidZ, sfLen + 0.06, 0.055, 0.16, angleY));
                  }
                  for (const f of [0.33, 0.67]) {
                    const vx = sx + (ex - sx) * f;
                    const vz = sz + (ez - sz) * f;
                    const vy = yAt(ts + (te - ts) * f);
                    addGeo('darkBronzeMullion', makeOrientedBox(vx, vy + (openH + 3.88) * 0.5, vz, 0.05, 3.88 - openH, 0.15, angleY));
                  }
                }
              } else {
                addGeo(
                  wallMat,
                  makeSlopedQuad(sx, sz, yAt(ts) + openH, yAt(ts) + roomH, ex, ez, yAt(te) + openH, yAt(te) + roomH, inx, inz, 0.26, 1.0 / roomH, 0, openH / roomH)
                );
              }

              const mx = (sx + ex) * 0.5;
              const mz = (sz + ez) * 0.5;
              const my = baseY + this.getSlopeY(mx);
              const ow = sp.e - sp.s;

              const openPartner = sp.partnerRi != null ? flObj.rooms[sp.partnerRi] : (edge.neighbor != null ? flObj.rooms[edge.neighbor] : null);
              let rOps = roomOpenings.get(room.id);
              if (!rOps) {
                rOps = [];
                roomOpenings.set(room.id, rOps);
              }
              rOps.push({
                x: mx,
                z: mz,
                width: ow,
                partnerType: openPartner ? (openPartner.spaceType || '') : '',
                outNx: edge.nx,
                outNz: edge.nz,
              });

              // Center the doorway tunnel & sliding door halfway across the actual inter-wall cavity!
              const halfCav = sp.perpDist * 0.5;
              const tunnelD = Math.max(0.28, sp.perpDist + 0.08);
              const tx = mx + edge.nx * halfCav;
              const tz = mz + edge.nz * halfCav;
              const passHalfW = Math.max(0.40, ow * 0.5 + 0.02);
              const passHalfD = Math.max(0.72, halfCav + 0.46);
              doorPassages.push({ x: tx, z: tz, dx, dz, nx: edge.nx, nz: edge.nz, hw: passHalfW, hd: passHalfD });

              // Deduplicate physical door frames/leafs across paired walls at the tunnel midpoint
              const dKey = `${Math.round(tx * 1.1)}_${Math.round(tz * 1.1)}`;
              if (!doorDedup.has(dKey)) {
                doorDedup.add(dKey);
                const isStorefrontDoor = isStorefrontFoyerSide || isStorefrontRoomSide;
                const trimMat = sp.kind === 'orb_arch' ? 'brassTrim' : (isStorefrontDoor ? 'darkBronzeMullion' : 'woodTrim');
                // Full-depth top lintel soffit, left & right jambs, AND watertight floor bridge sealing the entire wall cavity!
                addGeo(trimMat, makeOrientedBox(tx, my + openH + 0.04, tz, ow + 0.16, 0.16, tunnelD, angleY));
                addGeo(trimMat, makeOrientedBox(sx + edge.nx * halfCav, my + openH * 0.5, sz + edge.nz * halfCav, 0.12, openH + 0.04, tunnelD, angleY));
                addGeo(trimMat, makeOrientedBox(ex + edge.nx * halfCav, my + openH * 0.5, ez + edge.nz * halfCav, 0.12, openH + 0.04, tunnelD, angleY));
                if (sp.bothCorr) {
                  addGeo('terrazzoFloor', makeOrientedBox(tx, my - 0.024, tz, ow + 0.24, 0.06, tunnelD + 0.10, angleY));
                } else {
                  addGeo('woodTrim', makeOrientedBox(tx, my + 0.008, tz, ow + 0.14, 0.024, tunnelD + 0.04, angleY));
                }

                // Add Star-Trek-style parting translucent frosted-glass sliding doors!
                if (sp.kind === 'door' && ow <= 2.35) {
                  const doorGroup = new THREE.Group();
                  doorGroup.position.set(tx, my, tz);
                  doorGroup.rotation.y = angleY;

                  const halfW = Math.max(0.38, (ow - 0.12) * 0.5);
                  const leafH = openH - 0.08;
                  const slideDist = halfW * 0.92;

                  const makeSlidingLeaf = (side) => {
                    const leaf = new THREE.Group();
                    // Translucent etched glass panel so you can see deeper into rooms & suites!
                    const pane = new THREE.Mesh(
                      new THREE.BoxGeometry(halfW - 0.02, leafH, 0.032),
                      this.materials.slidingDoorGlass
                    );
                    pane.position.set(0, leafH * 0.5, 0);
                    leaf.add(pane);

                    // Slim brass top/bottom/inner stiles & center divider mullion
                    const topBar = new THREE.Mesh(new THREE.BoxGeometry(halfW, 0.06, 0.055), this.materials.brassTrim);
                    topBar.position.set(0, leafH - 0.03, 0);
                    leaf.add(topBar);
                    const botBar = new THREE.Mesh(new THREE.BoxGeometry(halfW, 0.14, 0.055), this.materials.brassTrim);
                    botBar.position.set(0, 0.07, 0);
                    leaf.add(botBar);
                    const midBar = new THREE.Mesh(new THREE.BoxGeometry(halfW, 0.045, 0.05), this.materials.brassTrim);
                    midBar.position.set(0, leafH * 0.44, 0);
                    leaf.add(midBar);
                    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.045, leafH, 0.06), this.materials.brassTrim);
                    seam.position.set(-side * (halfW * 0.5 - 0.022), leafH * 0.5, 0);
                    leaf.add(seam);

                    leaf.position.x = side * (halfW * 0.5);
                    return leaf;
                  };

                  const leftLeaf = makeSlidingLeaf(-1);
                  const rightLeaf = makeSlidingLeaf(1);
                  doorGroup.add(leftLeaf);
                  doorGroup.add(rightLeaf);
                  group.add(doorGroup);

                  // Occasionally mount an engraved brass-framed department transom plaque ABOVE the door lintel
                  // so it remains clearly legible down the hallway even when the glass doors slide open!
                  const partnerRoom = sp.partnerRi != null ? flObj.rooms[sp.partnerRi] : null;
                  const signSpec = this._pickDoorSignSpec(floorId, dKey, room, partnerRoom, halfW);
                  if (signSpec && capH - (openH + 0.14) >= 0.34) {
                    const plaqueW = Math.min(0.88, Math.max(0.66, ow * 0.62));
                    const plaqueH = Math.min(capH - openH - 0.18, plaqueW * (224 / 512));
                    const signMat = this._getDoorSignMaterial(signSpec);

                    const aIsHall = room.spaceType === 'corridor' || room.spaceType === 'stairway';
                    const bIsHall = partnerRoom && (partnerRoom.spaceType === 'corridor' || partnerRoom.spaceType === 'stairway');
                    // Place flush on the corridor-facing wall above the wooden lintel using that wall's exact surface & normal
                    const onSideB = !aIsHall && bIsHall;
                    const wallX = (onSideB && sp.partnerX != null) ? sp.partnerX : (onSideB ? mx + edge.nx * sp.perpDist : mx);
                    const wallZ = (onSideB && sp.partnerZ != null) ? sp.partnerZ : (onSideB ? mz + edge.nz * sp.perpDist : mz);
                    const outNx = (onSideB && sp.partnerNx != null) ? -sp.partnerNx : (onSideB ? edge.nx : inx);
                    const outNz = (onSideB && sp.partnerNz != null) ? -sp.partnerNz : (onSideB ? edge.nz : inz);
                    const plaqueY = baseY + this.getSlopeY(wallX) + openH + 0.16 + plaqueH * 0.5;
                    const faceYaw = Math.atan2(outNx, outNz);

                    const frame = new THREE.Mesh(this.unitBoxGeo, this.materials.brassTrim);
                    frame.scale.set(plaqueW + 0.028, plaqueH + 0.028, 0.036);
                    frame.position.set(wallX + outNx * 0.020, plaqueY, wallZ + outNz * 0.020);
                    frame.rotation.y = faceYaw;
                    group.add(frame);

                    const frontPlate = new THREE.Mesh(this.unitPlaneGeo, signMat);
                    frontPlate.scale.set(plaqueW, plaqueH, 1);
                    frontPlate.position.set(wallX + outNx * 0.040, plaqueY, wallZ + outNz * 0.040);
                    frontPlate.rotation.y = faceYaw;
                    group.add(frontPlate);
                  }

                  doors.push({
                    leftLeaf,
                    rightLeaf,
                    halfW,
                    slideDist,
                    x: tx,
                    y: my,
                    z: tz,
                    openAmount: 0,
                    targetOpen: 0,
                    slid: false,
                  });
                }
              }
            }
          }
        }
      }
    }

    // Add overhead continuous copper/brass steam conduits along main corridors!
    for (const room of flObj.rooms) {
      if (room.spaceType !== 'corridor' && room.spaceType !== 'mechanical') continue;
      if (room.areaSqFt < 200) continue;
      // Find bounding box of corridor and run brass steam pipes near the ceiling
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const [px, pz] of room.polygon) {
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (pz < minZ) minZ = pz;
        if (pz > maxZ) maxZ = pz;
      }
      if (maxX - minX > 14) {
        const cappedMaxX = ((floorId === '1' && room.id === '176') || (floorId === '2' && room.id === '275'))
          ? Math.min(maxX, 134.8)
          : maxX;
        if (cappedMaxX - minX > 14) {
          const zCenter = (minZ + maxZ) * 0.5;
          const pipeLen = Math.min(cappedMaxX - minX - 2, 195);
          const mx = (minX + cappedMaxX) * 0.5;
          const my = baseY + this.getSlopeY(mx) + defaultH - 0.28;
          for (const zOff of [-0.75, 0.75]) {
            const pipe = new THREE.CylinderGeometry(0.065, 0.065, pipeLen, 8);
            pipe.rotateZ(Math.PI / 2);
            pipe.translate(mx, my, zCenter + zOff);
            addGeo('brassTrim', pipe);
          }
        }
      }
    }

    // Baker Hall East Double-Height Guastavino Entrance Foyer & Floor 2 English Balcony Overlook!
    if (floorId === '1' || floorId === '2') {
      this._buildBakerEastAtrium(floorId, addGeo, group, lightAnchors);
    }

    // Merge every material bucket into a SINGLE draw call!
    let meshCount = 0;
    for (const [matKey, geoList] of Object.entries(buckets)) {
      const merged = mergeGeometries(geoList);
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, this.materials[matKey]);
      mesh.frustumCulled = false;
      group.add(mesh);
      meshCount++;
    }

    // Add a warm atmospheric pool of real Three.js PointLights (budgeted carefully for high FPS!)
    // Pick up to 16 well-spaced corridor sconce lights
    const chosenLights = [];
    for (const la of lightAnchors) {
      if (chosenLights.every((c) => Math.hypot(c.x - la.x, c.z - la.z) > 17.5)) {
        chosenLights.push(la);
        if (chosenLights.length >= this.maxLights) break;
      }
    }
    for (const la of chosenLights) {
      const pt = new THREE.PointLight('#ffcf84', 2.4, 22, 1.55);
      pt.position.set(la.x + la.nx * 0.4, la.y, la.z + la.nz * 0.4);
      group.add(pt);
    }

    // Carve guaranteed pass-through channels through every doorway/archway so ZERO interior colliders can block a door!
    const colliders = this._carveDoorwayPassages(rawColliders, doorPassages);

    const built = {
      id: floorId,
      group,
      colliders,
      doorPassages,
      doors,
      wallFixtures,
      roomOpenings,
      rooms: flObj.rooms,
      meshCount,
    };
    this.builtFloors.set(floorId, built);
    return built;
  }

  // =========================================================================
  // BAKER HALL EAST DOUBLE-HEIGHT GUASTAVINO ENTRANCE & FLOOR 2 BALCONY
  // Faithfully models the real Baker Hall East Foyer:
  //  - Double-height herringbone terracotta Guastavino barrel vault + transverse ribs
  //  - Floor 2 arched balcony bridge overlooking Floor 1 (with herringbone brick parapet)
  //  - Cream glazed subway-brick walls, limestone entablature cornice & semicircular lunette windows
  //  - Full-height dark-bronze mullioned storefronts for Philosophy (BH 161) & Advising (BH 160)
  //  - Monumental 2-story semicircular arched east fanlight window, glass airlock & radiators
  // =========================================================================
  _getMariannaPlaqueMat() {
    if (this._mariannaPlaqueMat) return this._mariannaPlaqueMat;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#231b14';
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = '#cfa24e';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 240, 304);
    ctx.strokeStyle = '#9c7836';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 220, 284);
    ctx.fillStyle = '#e6c57a';
    ctx.textAlign = 'center';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText('MARIANNA BROWN DIETRICH COLLEGE', 128, 36);
    // Gold-framed oval/rect portrait silhouette in upper center
    ctx.strokeStyle = '#d4aa56';
    ctx.lineWidth = 3;
    ctx.strokeRect(88, 48, 80, 96);
    ctx.fillStyle = '#6e532b';
    ctx.beginPath(); ctx.arc(128, 82, 16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(128, 128, 28, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f0d89c';
    ctx.font = 'italic bold 13px Georgia, serif';
    ctx.fillText('Marianna Brown Dietrich', 128, 164);
    ctx.fillStyle = '#cbb68a';
    ctx.font = '10px Georgia, serif';
    for (let ln = 0; ln < 8; ln++) {
      ctx.fillRect(34, 182 + ln * 13, ln === 7 ? 130 : 188, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this._mariannaPlaqueMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.45 });
    return this._mariannaPlaqueMat;
  }

  _buildBakerEastAtrium(floorId, addGeo, group, lightAnchors) {
    const X_BRIDGE_W = 135.33;
    const X_BALCONY = 139.672;
    const X_EAST = 154.85;
    const Z_NORTH = -5.69;
    const Z_SOUTH = 1.77;
    const Z_MID = (Z_NORTH + Z_SOUTH) * 0.5; // -1.96
    const R_VAULT = (Z_SOUTH - Z_NORTH) * 0.5; // 3.73m half-width

    const y1 = (x) => this.getFloorY('1', x);
    const y2 = (x) => this.getFloorY('2', x); // = y1(x) + 4.40

    // -----------------------------------------------------------------------
    // 1. Double-Height Herringbone Guastavino Barrel Vault (x = 135.25..154.88)
    // -----------------------------------------------------------------------
    const VAULT_SPRING_H = 4.56; // above y1(x); crown reaches y1 + 4.56 + 3.73 = y1 + 8.29m!
    const xSegs = 8;
    const thSegs = 24;
    for (let ix = 0; ix < xSegs; ix++) {
      const xa = 135.25 + ((X_EAST - 135.25) * ix) / xSegs;
      const xb = 135.25 + ((X_EAST - 135.25) * (ix + 1)) / xSegs;
      const yaBase = y1(xa) + VAULT_SPRING_H;
      const ybBase = y1(xb) + VAULT_SPRING_H;

      for (let it = 0; it < thSegs; it++) {
        const t0 = (it / thSegs) * Math.PI;
        const t1 = ((it + 1) / thSegs) * Math.PI;
        const z0 = Z_MID - Math.cos(t0) * R_VAULT;
        const z1 = Z_MID - Math.cos(t1) * R_VAULT;
        const h0 = Math.sin(t0) * R_VAULT;
        const h1 = Math.sin(t1) * R_VAULT;

        const g = new THREE.BufferGeometry();
        const pos = new Float32Array([
          xa, yaBase + h0, z0,
          xb, ybBase + h0, z0,
          xb, ybBase + h1, z1,
          xa, yaBase + h1, z1,
        ]);
        const tm = (t0 + t1) * 0.5;
        const ny = -Math.sin(tm);
        const nz = Math.cos(tm);
        const nrm = new Float32Array([0, ny, nz, 0, ny, nz, 0, ny, nz, 0, ny, nz]);
        const arc0 = it * (Math.PI * R_VAULT / thSegs) * 0.34;
        const arc1 = (it + 1) * (Math.PI * R_VAULT / thSegs) * 0.34;
        const uvs = new Float32Array([
          xa * 0.34, arc0,
          xb * 0.34, arc0,
          xb * 0.34, arc1,
          xa * 0.34, arc1,
        ]);
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
        g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        g.setIndex([0, 1, 2, 0, 2, 3]);
        addGeo('guastavinoDouble', g);
      }
    }

    // Projecting transverse Guastavino arch ribs + the Cream Glazed-Brick Balcony Triumphal Arch!
    const ribSpecs = [
      { x: X_BRIDGE_W + 0.08, mat: 'creamGlazedBrickDouble', w: 0.34, thick: 0.16 },
      { x: X_BALCONY,         mat: 'creamGlazedBrickDouble', w: 0.42, thick: 0.22 },
      { x: 143.45,            mat: 'guastavinoDouble',       w: 0.28, thick: 0.10 },
      { x: 147.10,            mat: 'guastavinoDouble',       w: 0.28, thick: 0.10 },
      { x: 150.75,            mat: 'guastavinoDouble',       w: 0.28, thick: 0.10 },
      { x: X_EAST - 0.18,     mat: 'creamGlazedBrickDouble', w: 0.36, thick: 0.20 },
    ];
    for (const rb of ribSpecs) {
      const ry0 = y1(rb.x) + VAULT_SPRING_H;
      for (let it = 0; it < 20; it++) {
        const tm = ((it + 0.5) / 20) * Math.PI;
        const segLen = (Math.PI * R_VAULT) / 20 + 0.03;
        const rz = Z_MID - Math.cos(tm) * (R_VAULT - rb.thick * 0.45);
        const ry = ry0 + Math.sin(tm) * (R_VAULT - rb.thick * 0.45);
        const box = new THREE.BoxGeometry(rb.w, rb.thick, segLen);
        box.rotateX(-tm + Math.PI * 0.5);
        box.translate(rb.x, ry, rz);
        addGeo(rb.mat, box);
      }
    }

    // West gable closure above Floor 2 ceiling at x = 135.25 so the high barrel vault is watertight!
    {
      const xw = 135.25;
      const ySpring = y1(xw) + VAULT_SPRING_H;
      const yCeil2 = y2(xw) + 4.18; // ~y1 + 8.58 (above vault crown y1+8.29, seals between y2+4.18 & vault)
      for (let it = 0; it < 18; it++) {
        const t0 = (it / 18) * Math.PI;
        const t1 = ((it + 1) / 18) * Math.PI;
        const z0 = Z_MID - Math.cos(t0) * R_VAULT;
        const z1 = Z_MID - Math.cos(t1) * R_VAULT;
        const h0 = Math.max(4.18, VAULT_SPRING_H - 4.40 + Math.sin(t0) * R_VAULT);
        const h1 = Math.max(4.18, VAULT_SPRING_H - 4.40 + Math.sin(t1) * R_VAULT);
        if (ySpring + Math.sin(t0) * R_VAULT > y2(xw) + 4.15 || ySpring + Math.sin(t1) * R_VAULT > y2(xw) + 4.15) {
          addGeo(
            'creamGlazedBrickDouble',
            makeSlopedQuad(
              xw, z0, y2(xw) + 4.16, ySpring + Math.sin(t0) * R_VAULT,
              xw, z1, y2(xw) + 4.16, ySpring + Math.sin(t1) * R_VAULT,
              1, 0, 0.3, 0.3
            )
          );
        }
        void h0; void h1;
      }
    }

    // -----------------------------------------------------------------------
    // 2. Molded Limestone Cornices & Upper Semicircular Lunette Windows (Photos 1 & 4)
    // -----------------------------------------------------------------------
    for (const side of [-1, 1]) {
      const wz = side < 0 ? Z_NORTH : Z_SOUTH;
      const inNz = side < 0 ? 1 : -1; // pointing inward toward Z_MID
      // Continuous upper cream-brick frieze (4.16..4.58m above y1) + projecting grey-buff limestone cornice!
      addGeo(
        'creamGlazedBrickDouble',
        makeSlopedQuad(
          X_BRIDGE_W, wz, y1(X_BRIDGE_W) + 4.08, y1(X_BRIDGE_W) + VAULT_SPRING_H + 0.06,
          X_EAST,     wz, y1(X_EAST) + 4.08,     y1(X_EAST) + VAULT_SPRING_H + 0.06,
          0, inNz, 0.32, 0.32
        )
      );
      const cornLen = X_EAST - X_BRIDGE_W;
      const cornMidX = (X_BRIDGE_W + X_EAST) * 0.5;
      addGeo(
        'corniceStone',
        makeOrientedBox(cornMidX, y1(cornMidX) + 4.38, wz + inNz * 0.12, cornLen, 0.24, 0.28, 0)
      );
      addGeo(
        'corniceStone',
        makeOrientedBox(cornMidX, y1(cornMidX) + 4.02, wz + inNz * 0.07, cornLen, 0.14, 0.16, 0)
      );

      // Semicircular Lunette Clerestory Window centered at x = 147.05 (above BH 161 & BH 160 storefronts!)
      const lxC = 147.05;
      const lRad = 2.45;
      const lyBase = y1(lxC) + VAULT_SPRING_H + 0.04;
      const lzPane = wz + inNz * 0.08;

      // Glowing semicircular fanlight lunette disc (16 radial segments)
      const fanSegs = 16;
      for (let f = 0; f < fanSegs; f++) {
        const a0 = (f / fanSegs) * Math.PI;
        const a1 = ((f + 1) / fanSegs) * Math.PI;
        const gFan = new THREE.BufferGeometry();
        const pFan = new Float32Array([
          lxC, lyBase, lzPane,
          lxC + Math.cos(a0) * lRad, lyBase + Math.sin(a0) * lRad * 0.88, lzPane,
          lxC + Math.cos(a1) * lRad, lyBase + Math.sin(a1) * lRad * 0.88, lzPane,
        ]);
        const nFan = new Float32Array([0, 0, inNz, 0, 0, inNz, 0, 0, inNz]);
        const uvFan = new Float32Array([0.5, 0, 0.5 + 0.5 * Math.cos(a0), Math.sin(a0), 0.5 + 0.5 * Math.cos(a1), Math.sin(a1)]);
        gFan.setAttribute('position', new THREE.BufferAttribute(pFan, 3));
        gFan.setAttribute('normal', new THREE.BufferAttribute(nFan, 3));
        gFan.setAttribute('uv', new THREE.BufferAttribute(uvFan, 2));
        gFan.setIndex(inNz > 0 ? [0, 2, 1] : [0, 1, 2]);
        addGeo('lunetteGlowGlass', gFan);

        // Cream-brick archivolt ring framing the lunette
        const am = (a0 + a1) * 0.5;
        const archBox = new THREE.BoxGeometry(0.36, 0.18, 0.18);
        archBox.rotateZ(am - Math.PI * 0.5);
        archBox.translate(
          lxC + Math.cos(am) * (lRad + 0.08),
          lyBase + Math.sin(am) * (lRad * 0.88 + 0.08),
          lzPane + inNz * 0.04
        );
        addGeo('creamGlazedBrickDouble', archBox);
      }
      // Dark-bronze vertical & horizontal muntin bars across the lunette window (Photo 4!)
      for (const mxOff of [-1.45, -0.52, 0.52, 1.45]) {
        const mh = Math.sqrt(Math.max(0.05, 1 - (mxOff / lRad) ** 2)) * lRad * 0.88;
        addGeo('darkBronzeMullion', makeOrientedBox(lxC + mxOff, lyBase + mh * 0.5, lzPane + inNz * 0.02, 0.065, mh, 0.08, 0));
      }
      addGeo('darkBronzeMullion', makeOrientedBox(lxC, lyBase + 0.92, lzPane + inNz * 0.02, lRad * 1.72, 0.06, 0.08, 0));
      addGeo('darkBronzeMullion', makeOrientedBox(lxC, lyBase + 0.04, lzPane + inNz * 0.03, lRad * 2.04, 0.08, 0.12, 0));
    }

    // -----------------------------------------------------------------------
    // 3. The Floor 2 Balcony Bridge & Herringbone Parapet (x = 135.33..139.672)
    // -----------------------------------------------------------------------
    const archSpanHalf = R_VAULT - 0.42; // 3.31m clear arch span between cream-brick side piers
    const archRise = 0.52;               // rises from y1 + 3.62m at springing to y1 + 4.14m at crown!
    const archSpringH = 3.62;

    // Cream glazed-brick side piers supporting the balcony bridge on North & South
    for (const [pz0, pz1] of [[Z_NORTH, Z_MID - archSpanHalf], [Z_MID + archSpanHalf, Z_SOUTH]]) {
      const pMidZ = (pz0 + pz1) * 0.5;
      const pW = Math.abs(pz1 - pz0);
      const pLen = X_BALCONY - X_BRIDGE_W;
      const pMidX = (X_BRIDGE_W + X_BALCONY) * 0.5;
      addGeo(
        'creamGlazedBrickDouble',
        makeOrientedBox(pMidX, y1(pMidX) + 2.75, pMidZ, pLen, 5.50, pW, 0)
      );
    }

    // Curved segmental cream-brick soffit under the Floor 2 Balcony Bridge (Photos 1 & 2!)
    const segN = 16;
    for (let s = 0; s < segN; s++) {
      const u0 = -1 + (2 * s) / segN;
      const u1 = -1 + (2 * (s + 1)) / segN;
      const za = Z_MID + u0 * archSpanHalf;
      const zb = Z_MID + u1 * archSpanHalf;
      const ha = archSpringH + (1 - u0 * u0) * archRise;
      const hb = archSpringH + (1 - u1 * u1) * archRise;

      // Underside soffit quad from X_BRIDGE_W to X_BALCONY
      const gSof = new THREE.BufferGeometry();
      const posS = new Float32Array([
        X_BRIDGE_W, y1(X_BRIDGE_W) + ha, za,
        X_BALCONY,  y1(X_BALCONY) + ha,  za,
        X_BALCONY,  y1(X_BALCONY) + hb,  zb,
        X_BRIDGE_W, y1(X_BRIDGE_W) + hb,  zb,
      ]);
      const nrmS = new Float32Array([0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0]);
      const uvS = new Float32Array([0, s * 0.2, 1.4, s * 0.2, 1.4, (s + 1) * 0.2, 0, (s + 1) * 0.2]);
      gSof.setAttribute('position', new THREE.BufferAttribute(posS, 3));
      gSof.setAttribute('normal', new THREE.BufferAttribute(nrmS, 3));
      gSof.setAttribute('uv', new THREE.BufferAttribute(uvS, 2));
      gSof.setIndex([0, 2, 1, 0, 3, 2]);
      addGeo('guastavinoDouble', gSof);

      // East & West vertical cream-brick arch spandrel faces rising from ha/hb up to y2 + 0.16!
      for (const [xFace, nxFace] of [[X_BALCONY, 1], [X_BRIDGE_W, -1]]) {
        const yTop = y2(xFace) + 0.16;
        addGeo(
          'creamGlazedBrickDouble',
          makeSlopedQuad(
            xFace, za, y1(xFace) + ha, yTop,
            xFace, zb, y1(xFace) + hb, yTop,
            nxFace, 0, 0.35, 0.35
          )
        );
      }
    }

    // Waist-high Balcony Parapet at x = X_BALCONY (y2 .. y2 + 1.06m) with Recessed Herringbone Terracotta Panel!
    const yBal2 = y2(X_BALCONY);
    const parSpan = archSpanHalf * 2 + 0.18;
    // Solid cream-brick parapet core (waist-high, 1.02m tall so Floor 2 walker at eye=1.68m looks straight over it!)
    addGeo(
      'creamGlazedBrickDouble',
      makeOrientedBox(X_BALCONY - 0.11, yBal2 + 0.51, Z_MID, 0.22, 1.02, parSpan, 0)
    );
    // Iconic recessed Herringbone Terracotta Guastavino Panel on the East face of the Balcony (Photos 1 & 2!)
    addGeo(
      'guastavinoDouble',
      makeOrientedBox(X_BALCONY + 0.012, yBal2 + 0.56, Z_MID, 0.025, 0.70, parSpan - 0.88, 0)
    );
    // Dark limestone/bronze coping rail along the top of the parapet (y2 + 1.05m)
    addGeo(
      'darkBronzeMullion',
      makeOrientedBox(X_BALCONY - 0.10, yBal2 + 1.05, Z_MID, 0.30, 0.07, parSpan + 0.30, 0)
    );

    if (floorId === '1') {
      // Visible Floor 2 balcony deck & upper corridor arch backdrop when looking UP from Floor 1!
      const bMidX = (X_BRIDGE_W + X_BALCONY) * 0.5;
      addGeo(
        'terrazzoFloor',
        makeOrientedBox(bMidX, y2(bMidX), Z_MID, X_BALCONY - X_BRIDGE_W, 0.06, R_VAULT * 2, 0)
      );
    }

    // -----------------------------------------------------------------------
    // 4. Monumental Two-Story Semicircular Arched East Entrance Window & Airlock (Photo 5)
    // -----------------------------------------------------------------------
    const xPortal = X_EAST;
    const yEast1 = y1(xPortal);
    const pZMid = -1.72;
    const pHalfW = 3.22; // spans z = -4.94 .. +1.50
    const pSpringH = 4.48;

    // Cream-brick side piers & upper spandrel corners framing the 2-story semicircular arch
    for (const [za, zb] of [[Z_NORTH, pZMid - pHalfW], [pZMid + pHalfW, Z_SOUTH]]) {
      addGeo(
        'creamGlazedBrickDouble',
        makeSlopedQuad(xPortal, za, yEast1, yEast1 + VAULT_SPRING_H + R_VAULT, xPortal, zb, yEast1, yEast1 + VAULT_SPRING_H + R_VAULT, -1, 0, 0.32, 0.32)
      );
    }
    // Semicircular arch spandrel between the 3.22m window arch and the 3.73m Guastavino vault above!
    for (let a = 0; a < 18; a++) {
      const th0 = (a / 18) * Math.PI;
      const th1 = ((a + 1) / 18) * Math.PI;
      const za = pZMid - Math.cos(th0) * pHalfW;
      const zb = pZMid - Math.cos(th1) * pHalfW;
      const winYa = yEast1 + pSpringH + Math.sin(th0) * pHalfW;
      const winYb = yEast1 + pSpringH + Math.sin(th1) * pHalfW;
      const vltYa = yEast1 + VAULT_SPRING_H + Math.sqrt(Math.max(0, R_VAULT * R_VAULT - (za - Z_MID) ** 2));
      const vltYb = yEast1 + VAULT_SPRING_H + Math.sqrt(Math.max(0, R_VAULT * R_VAULT - (zb - Z_MID) ** 2));
      addGeo(
        'creamGlazedBrickDouble',
        makeSlopedQuad(xPortal, za, winYa, Math.max(winYa + 0.15, vltYa + 0.08), xPortal, zb, winYb, Math.max(winYb + 0.15, vltYb + 0.08), -1, 0, 0.32, 0.32)
      );

      // Transparent starship viewport fanlight wedge looking out toward Saturn!
      const gWin = new THREE.BufferGeometry();
      const pWin = new Float32Array([
        xPortal + 0.03, yEast1 + pSpringH, pZMid,
        xPortal + 0.03, winYa, za,
        xPortal + 0.03, winYb, zb,
      ]);
      const nWin = new Float32Array([-1, 0, 0, -1, 0, 0, -1, 0, 0]);
      const uvWin = new Float32Array([0.5, 0, 0, 1, 1, 1]);
      gWin.setAttribute('position', new THREE.BufferAttribute(pWin, 3));
      gWin.setAttribute('normal', new THREE.BufferAttribute(nWin, 3));
      gWin.setAttribute('uv', new THREE.BufferAttribute(uvWin, 2));
      gWin.setIndex([0, 1, 2]);
      addGeo('windowGlass', gWin);

      // Outer & concentric inner dark-bronze fanlight arch rings (Photo 5!)
      const tm = (th0 + th1) * 0.5;
      for (const radMul of [1.0, 0.58]) {
        const bar = new THREE.BoxGeometry(0.14, 0.075, (Math.PI * pHalfW * radMul) / 18 + 0.02);
        bar.rotateX(-tm + Math.PI * 0.5);
        bar.translate(xPortal - 0.02, yEast1 + pSpringH + Math.sin(tm) * pHalfW * radMul, pZMid - Math.cos(tm) * pHalfW * radMul);
        addGeo('darkBronzeMullion', bar);
      }
    }
    // Lower rectangular glass pane below fanlight springing (yEast1 .. yEast1 + pSpringH)
    addGeo(
      'windowGlass',
      makeSlopedQuad(xPortal + 0.03, pZMid - pHalfW, yEast1, yEast1 + pSpringH, xPortal + 0.03, pZMid + pHalfW, yEast1, yEast1 + pSpringH, -1, 0, 1, 1)
    );
    // Vertical & horizontal dark-bronze curtain-wall mullions + radial fanlight spokes (Photo 5!)
    for (const zOff of [-pHalfW, -1.82, 1.82, pHalfW]) {
      const topH = pSpringH + Math.sqrt(Math.max(0, pHalfW * pHalfW - zOff * zOff));
      addGeo('darkBronzeMullion', makeOrientedBox(xPortal - 0.02, yEast1 + topH * 0.5, pZMid + zOff, 0.14, topH, 0.09, 0));
    }
    for (const hBar of [2.98, pSpringH]) {
      addGeo('darkBronzeMullion', makeOrientedBox(xPortal - 0.02, yEast1 + hBar, pZMid, 0.14, 0.09, pHalfW * 2, 0));
    }
    for (const ang of [0.22, 0.45, 0.70, 0.95, 2.19, 2.44, 2.69, 2.92]) {
      const spoke = new THREE.BoxGeometry(0.10, 0.05, pHalfW * 0.42);
      spoke.rotateX(-ang + Math.PI * 0.5);
      spoke.translate(xPortal - 0.02, yEast1 + pSpringH + Math.sin(ang) * pHalfW * 0.79, pZMid - Math.cos(ang) * pHalfW * 0.79);
      addGeo('darkBronzeMullion', spoke);
    }

    // Recessed Dark-Bronze & Glass Airlock Vestibule Box (x = 153.37..154.85, z = -3.51..0.12, H = 3.02m, Photo 5!)
    const vX0 = 153.37, vX1 = xPortal;
    const vZ0 = -3.51, vZ1 = 0.12, vZM = (vZ0 + vZ1) * 0.5, vW = vZ1 - vZ0;
    const vH = 3.02;
    // Vestibule roof cap & glazed front/sides
    addGeo('darkBronzeMullion', makeOrientedBox((vX0 + vX1) * 0.5, yEast1 + vH, vZM, vX1 - vX0 + 0.12, 0.12, vW + 0.12, 0));
    addGeo('storefrontGlass', makeSlopedQuad(vX0, vZ0, yEast1 + 0.25, yEast1 + vH, vX0, vZ1, yEast1 + 0.25, yEast1 + vH, -1, 0, 1, 1));
    for (const vzSide of [vZ0, vZ1]) {
      addGeo('storefrontGlass', makeSlopedQuad(vX0, vzSide, yEast1 + 0.25, yEast1 + vH, vX1, vzSide, yEast1 + 0.25, yEast1 + vH, 0, vzSide < vZM ? -1 : 1, 1, 1));
      addGeo('darkBronzeMullion', makeOrientedBox((vX0 + vX1) * 0.5, yEast1 + vH * 0.5, vzSide, 0.08, vH, 0.08, 0));
    }
    // Double entrance doors + transom & brass push-bars on front of airlock (x = 153.37)
    for (const dz of [vZ0, -2.55, -1.70, -0.84, vZ1]) {
      addGeo('darkBronzeMullion', makeOrientedBox(vX0, yEast1 + vH * 0.5, dz, 0.10, vH, 0.085, 0));
    }
    addGeo('darkBronzeMullion', makeOrientedBox(vX0, yEast1 + 2.32, vZM, 0.11, 0.08, vW, 0));
    addGeo('darkBronzeMullion', makeOrientedBox(vX0, yEast1 + 0.14, vZM, 0.10, 0.28, vW, 0));
    addGeo('brassTrim', makeOrientedBox(vX0 - 0.05, yEast1 + 1.04, vZM, 0.04, 0.05, 1.65, 0));

    // Twin dark cast-iron ribbed steam radiators flanking the airlock vestibule (Photo 5!)
    for (const rz of [-4.22, 0.82]) {
      addGeo('radiatorIron', makeOrientedBox(xPortal - 0.28, yEast1 + 0.44, rz, 0.28, 0.86, 1.05, 0));
      addGeo('darkBronzeMullion', makeOrientedBox(xPortal - 0.28, yEast1 + 0.89, rz, 0.32, 0.04, 1.10, 0));
    }

    // -----------------------------------------------------------------------
    // 5. Shared Foyer Furnishings, Sconces, Plaques & Floor-2 Look-Down Shell
    // -----------------------------------------------------------------------
    if (floorId === '2') {
      // Render the complete Floor 1 Baker Entrance Foyer below the balcony so looking down from Floor 2 English matches Photo 1!
      const fMidX = (X_BRIDGE_W + X_EAST) * 0.5;
      const gFl1 = new THREE.PlaneGeometry(X_EAST - X_BRIDGE_W, Z_SOUTH - Z_NORTH + 0.8, 6, 1);
      gFl1.rotateX(-Math.PI * 0.5);
      const pFl1 = gFl1.attributes.position;
      for (let i = 0; i < pFl1.count; i++) {
        const wx = pFl1.getX(i) + fMidX;
        const wz = pFl1.getZ(i) + Z_MID;
        pFl1.setXYZ(i, wx, y1(wx), wz);
      }
      gFl1.computeVertexNormals();
      addGeo('bakerQuarryFloor', gFl1);

      // Lower North & South glazed-brick piers + glowing BH 161 (Philosophy) & BH 160 (Advising) storefronts!
      for (const side of [-1, 1]) {
        const wz = side < 0 ? Z_NORTH : Z_SOUTH;
        const inNz = side < 0 ? 1 : -1;
        // West & East glazed-brick piers flanking the 5.1m storefront
        for (const [xa, xb] of [[X_BRIDGE_W, 144.45], [149.65, X_EAST]]) {
          addGeo(
            'creamGlazedBrickDouble',
            makeSlopedQuad(xa, wz, y1(xa), y1(xa) + 4.10, xb, wz, y1(xb), y1(xb) + 4.10, 0, inNz, 0.32, 0.32)
          );
        }
        // Warm illuminated interior alcove backdrop behind the 5.1m storefront glass!
        const backZ = wz - inNz * 1.45;
        addGeo(
          'lunetteGlowGlass',
          makeSlopedQuad(144.45, backZ, y1(144.45), y1(144.45) + 3.95, 149.65, backZ, y1(149.65), y1(149.65) + 3.95, 0, inNz, 1, 1)
        );
        addGeo(
          'parquetFloor',
          makeOrientedBox(147.05, y1(147.05) + 0.01, (wz + backZ) * 0.5, 5.25, 0.03, 1.50, 0)
        );
        // Full-height dark-bronze 3-bay storefront mullion grid + clear glass
        const sfY = y1(147.05);
        addGeo('darkBronzeMullion', makeOrientedBox(147.05, sfY + 0.18, wz, 5.20, 0.36, 0.14, 0));
        addGeo('storefrontGlass', makeSlopedQuad(144.45, wz, sfY + 0.36, sfY + 3.88, 149.65, wz, sfY + 0.36, sfY + 3.88, 0, inNz, 1, 1));
        for (const bh of [1.82, 2.58, 3.24, 3.86]) {
          addGeo('darkBronzeMullion', makeOrientedBox(147.05, sfY + bh, wz, 5.22, 0.055, 0.15, 0));
        }
        for (const vx of [144.45, 145.32, 146.18, 147.05, 147.92, 148.78, 149.65]) {
          addGeo('darkBronzeMullion', makeOrientedBox(vx, sfY + 2.12, wz, 0.055, 3.54, 0.15, 0));
        }
      }
    }

    // Charcoal Entrance Carpet Runner down the center of the quarry-tile foyer + storefront mats (Photos 1, 2, 5!)
    {
      const rMidX = 145.4;
      const rLen = 15.6;
      const gRun = new THREE.PlaneGeometry(rLen, 1.88, 5, 1);
      gRun.rotateX(-Math.PI * 0.5);
      const pR = gRun.attributes.position;
      for (let i = 0; i < pR.count; i++) {
        const wx = pR.getX(i) + rMidX;
        const wz = pR.getZ(i) + pZMid;
        pR.setXYZ(i, wx, y1(wx) + 0.012, wz);
      }
      gRun.computeVertexNormals();
      addGeo('entranceMatRunner', gRun);

      for (const mz of [-4.72, 0.55]) {
        const gMat = new THREE.PlaneGeometry(2.55, 1.15);
        gMat.rotateX(-Math.PI * 0.5);
        gMat.translate(147.05, y1(147.05) + 0.012, mz);
        addGeo('entranceMatRunner', gMat);
      }
    }

    // Upward Milk-Glass Brass Wall Sconces on the cream-brick piers (Photos 1–5!)
    for (const sx of [142.3, 151.3]) {
      for (const [sz, snz] of [[Z_NORTH + 0.06, 1], [Z_SOUTH - 0.06, -1]]) {
        const sy = y1(sx) + 2.72;
        addGeo('brassTrim', makeOrientedBox(sx, sy - 0.14, sz + snz * 0.05, 0.09, 0.24, 0.12, 0));
        addGeo('brassTrim', makeOrientedBox(sx, sy - 0.04, sz + snz * 0.14, 0.06, 0.04, 0.20, 0));
        const globe = new THREE.SphereGeometry(0.115, 12, 10);
        globe.scale(0.88, 1.22, 0.88);
        globe.translate(sx, sy + 0.11, sz + snz * 0.21);
        addGeo('milkGlassGlobe', globe);
        if (floorId === '1') {
          lightAnchors.push({ x: sx, y: sy + 0.15, z: sz + snz * 0.35, nx: 0, nz: snz });
        }
      }
    }
    if (floorId === '2') {
      lightAnchors.push({ x: 144.0, y: y2(144.0) + 2.2, z: Z_MID, nx: -1, nz: 0 });
    }

    // Marianna Brown Dietrich Gold/Bronze Plaque (north pier) & Bas-Relief Plaque (south pier, Photo 5!)
    {
      const mp = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.08), this._getMariannaPlaqueMat());
      mp.position.set(151.85, y1(151.85) + 1.66, Z_NORTH + 0.035);
      group.add(mp);

      addGeo('darkBronzeMullion', makeOrientedBox(151.85, y1(151.85) + 1.66, Z_SOUTH - 0.03, 0.82, 1.04, 0.045, 0));
      addGeo('brassTrim', makeOrientedBox(151.85, y1(151.85) + 1.72, Z_SOUTH - 0.058, 0.34, 0.42, 0.02, 0));
    }

    // Oak 3-Shelf "The Tartan" Newspaper Stand, Waiting Benches & Dark-Framed Glass Display Cases (Photos 1–5!)
    {
      // Wooden Tartan newspaper stand beside Advising (x = 150.35, z = +1.34)
      const tx = 150.35, tz = 1.34, ty = y1(tx);
      addGeo('woodTrim', makeOrientedBox(tx, ty + 0.52, tz, 0.52, 1.04, 0.36, 0));
      for (const sh of [0.28, 0.58, 0.86]) {
        addGeo('brassTrim', makeOrientedBox(tx, ty + sh, tz - 0.02, 0.46, 0.025, 0.30, 0));
      }

      // Waiting benches along east & west piers (north & south walls)
      for (const [bx, bz] of [[151.85, Z_NORTH + 0.34], [151.95, Z_SOUTH - 0.34], [142.35, Z_NORTH + 0.34]]) {
        const by = y1(bx);
        addGeo('woodTrim', makeOrientedBox(bx, by + 0.44, bz, 1.48, 0.055, 0.46, 0));
        for (const lxOff of [-0.58, 0.58]) {
          addGeo('darkBronzeMullion', makeOrientedBox(bx + lxOff, by + 0.22, bz, 0.07, 0.42, 0.40, 0));
        }
      }

      // Dark-framed wall display cases on the west glazed-brick piers (x = 142.35, north & south)
      for (const [cx, cz, cnz] of [[142.35, Z_NORTH + 0.05, 1], [142.35, Z_SOUTH - 0.05, -1]]) {
        const cy = y1(cx) + 1.62;
        addGeo('darkBronzeMullion', makeOrientedBox(cx, cy, cz, 1.56, 1.08, 0.09, 0));
        addGeo('corkBoard', makeOrientedBox(cx, cy, cz + cnz * 0.035, 1.42, 0.94, 0.03, 0));
        addGeo('storefrontGlass', makeOrientedBox(cx, cy, cz + cnz * 0.055, 1.46, 0.98, 0.01, 0));
      }

      // Warm Tiffany-style amber desk lamp & crimson club armchairs visible inside BH 161 Philosophy (Photo 1 & 3!)
      const px = 148.65, pz = -7.65, py = y1(px);
      addGeo('woodTrim', makeOrientedBox(px, py + 0.38, pz, 0.86, 0.76, 0.56, 0));
      addGeo('brassTrim', makeOrientedBox(px, py + 0.92, pz, 0.04, 0.32, 0.04, 0));
      const shade = new THREE.ConeGeometry(0.22, 0.18, 12);
      shade.translate(px, py + 1.10, pz);
      addGeo('milkGlassGlobe', shade);
      for (const [ax, az] of [[148.85, -6.98], [145.35, -7.15]]) {
        addGeo('auditoriumWall', makeOrientedBox(ax, y1(ax) + 0.36, az, 0.74, 0.68, 0.72, 0));
      }
    }
  }

  _clipSegOutsideBox(c, p, hwOverride = null, hdOverride = null) {
    const hw = hwOverride !== null ? hwOverride : p.hw;
    const hd = hdOverride !== null ? hdOverride : p.hd;
    const u1 = (c.x1 - p.x) * p.dx + (c.z1 - p.z) * p.dz;
    const v1 = (c.x1 - p.x) * p.nx + (c.z1 - p.z) * p.nz;
    const u2 = (c.x2 - p.x) * p.dx + (c.z2 - p.z) * p.dz;
    const v2 = (c.x2 - p.x) * p.nx + (c.z2 - p.z) * p.nz;
    const du = u2 - u1;
    const dv = v2 - v1;
    let t0 = 0.0;
    let t1 = 1.0;
    const tests = [
      [-du, u1 + hw],
      [du, hw - u1],
      [-dv, v1 + hd],
      [dv, hd - v1],
    ];
    for (let k = 0; k < 4; k++) {
      const a = tests[k][0];
      const b = tests[k][1];
      if (Math.abs(a) < 1e-9) {
        if (b < 0) return [c];
      } else {
        const t = b / a;
        if (a < 0) {
          if (t > t1) return [c];
          if (t > t0) t0 = t;
        } else {
          if (t < t0) return [c];
          if (t < t1) t1 = t;
        }
      }
    }
    if (t0 >= t1) return [c];
    const out = [];
    if (t0 > 0.006) {
      out.push({
        x1: c.x1,
        z1: c.z1,
        x2: c.x1 + (c.x2 - c.x1) * t0,
        z2: c.z1 + (c.z2 - c.z1) * t0,
        nx: c.nx,
        nz: c.nz,
        isExt: c.isExt,
      });
    }
    if (t1 < 0.994) {
      out.push({
        x1: c.x1 + (c.x2 - c.x1) * t1,
        z1: c.z1 + (c.z2 - c.z1) * t1,
        x2: c.x2,
        z2: c.z2,
        nx: c.nx,
        nz: c.nz,
        isExt: c.isExt,
      });
    }
    return out;
  }

  _carveDoorwayPassages(rawColliders, doorPassages) {
    if (!doorPassages || doorPassages.length === 0) return rawColliders;
    const out = [];
    for (const c of rawColliders) {
      const cMinX = Math.min(c.x1, c.x2);
      const cMaxX = Math.max(c.x1, c.x2);
      const cMinZ = Math.min(c.z1, c.z2);
      const cMaxZ = Math.max(c.z1, c.z2);
      let segs = [c];
      for (let i = 0; i < doorPassages.length; i++) {
        const p = doorPassages[i];
        const r = p.hw + p.hd + 0.2;
        if (cMaxX < p.x - r || cMinX > p.x + r || cMaxZ < p.z - r || cMinZ > p.z + r) continue;
        // Trim any stray courtyard-corner tip on exterior-flagged segments if it pokes directly into an interior doorway throat
        const hwUse = c.isExt ? 0.38 : p.hw;
        const hdUse = c.isExt ? 0.56 : p.hd;
        const next = [];
        for (let s = 0; s < segs.length; s++) {
          const pieces = this._clipSegOutsideBox(segs[s], p, hwUse, hdUse);
          for (let k = 0; k < pieces.length; k++) next.push(pieces[k]);
        }
        segs = next;
        if (segs.length === 0) break;
      }
      for (const sg of segs) {
        if (Math.hypot(sg.x2 - sg.x1, sg.z2 - sg.z1) > 0.02) {
          out.push(sg);
        }
      }
    }
    return out;
  }

  _normalizeDeptName(dept) {
    if (!dept) return '';
    if (dept.toLowerCase().includes('pghbusiness')) return 'Business Administration';
    return dept.trim();
  }

  _isSignableRoom(r) {
    if (!r) return false;
    if (r.spaceType === 'restroom' || r.spaceType === 'food') return true;
    if (['corridor', 'stairway', 'utility', 'mechanical', 'telecom'].includes(r.spaceType)) {
      return false;
    }
    const d = this._normalizeDeptName(r.dept);
    if (!d) return false;
    const skip = new Set([
      'Baker–Porter Common',
      'FMS Operations – Maintenance',
      'FMS Operations – Custodial',
      'Communications Cabling Infrastructure',
      'Network Operations',
      'Telecommunications',
      'Independent Vendors',
    ]);
    return !skip.has(d);
  }

  _pickDoorSignSpec(floorId, dKey, roomA, roomB, halfW) {
    if (halfW < 0.44) return null;
    const aIsHall = roomA && (roomA.spaceType === 'corridor' || roomA.spaceType === 'stairway');
    const bIsHall = roomB && (roomB.spaceType === 'corridor' || roomB.spaceType === 'stairway');

    let target = null;
    let fromCorridor = false;
    if (aIsHall && this._isSignableRoom(roomB)) {
      target = roomB;
      fromCorridor = true;
    } else if (bIsHall && this._isSignableRoom(roomA)) {
      target = roomA;
      fromCorridor = true;
    } else if (this._isSignableRoom(roomA)) {
      target = roomA;
    } else if (this._isSignableRoom(roomB)) {
      target = roomB;
    }
    if (!target) return null;

    // Deterministic hash so signs appear occasionally (~28% of hallway doors, ~45% on labs/classrooms/lounges)
    const keyStr = `${floorId}:${dKey}:${target.id}`;
    let h = 2166136261 >>> 0;
    for (let i = 0; i < keyStr.length; i++) {
      h ^= keyStr.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    const isSpecialAmenity = target.spaceType === 'restroom' || target.spaceType === 'food';
    const isFeaturedSpace = ['classroom', 'auditorium', 'lab', 'conference', 'lounge', 'meeting'].includes(target.spaceType);
    const threshold = isSpecialAmenity ? 90 : (fromCorridor ? (isFeaturedSpace ? 56 : 36) : 12);
    if ((h % 100) >= threshold) return null;

    const dept = target.spaceType === 'restroom'
      ? 'Public Rest Room'
      : (target.spaceType === 'food' ? 'Food Facility' : this._normalizeDeptName(target.dept));
    const rawId = String(target.id || '').split('_')[0];
    const hasCleanId = Boolean(rawId && !rawId.includes('-'));
    const cx = Array.isArray(target.center) ? target.center[0] : 0;
    const hallName = cx > 40 ? 'BAKER HALL' : (cx < -42 ? 'PORTER HALL' : 'BAKER–PORTER');
    const header = hasCleanId ? `${hallName}  ·  ROOM ${rawId}` : `${hallName}  ·  CARNEGIE MELLON`;

    const roleMap = {
      office: 'FACULTY & STAFF OFFICE',
      lab: 'RESEARCH LABORATORY',
      classroom: 'SEMINAR & LECTURE ROOM',
      auditorium: 'LECTURE AUDITORIUM',
      conference: 'CONFERENCE SUITE',
      meeting: 'MEETING ROOM',
      study: 'STUDY & COMPUTING',
      lounge: 'DEPARTMENT LOUNGE',
      restroom: 'STATION LAVATORY',
      food: 'PROVISIONS & REFRESHMENTS',
    };
    const subtitle = target.is219Suite ? 'SUITE 219 OBSERVATORY' : (roleMap[target.spaceType] || 'DEPARTMENT SUITE');
    return { header, dept, subtitle };
  }

  _getDoorSignMaterial({ header, dept, subtitle }) {
    const cacheKey = `${header}|${dept}|${subtitle}`;
    if (this.doorSignMatCache.has(cacheKey)) {
      return this.doorSignMatCache.get(cacheKey);
    }

    const W = 512;
    const H = 224;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    const dl = dept.toLowerCase();
    const isSciEng =
      dl.includes('engineering') ||
      dl.includes('statistics') ||
      dl.includes('psychology') ||
      dl.includes('neuroscience') ||
      dl.includes('cluster');

    // Deep architectural enamel / oiled-walnut background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (isSciEng) {
      bgGrad.addColorStop(0, '#1a2833');
      bgGrad.addColorStop(1, '#101a22');
    } else {
      bgGrad.addColorStop(0, '#291d15');
      bgGrad.addColorStop(1, '#19110c');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Double brass border + corner brass screw heads
    ctx.strokeStyle = '#cfa352';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, W - 16, H - 16);
    ctx.strokeStyle = 'rgba(228, 193, 122, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, W - 32, H - 32);

    for (const [sx, sy] of [[28, 28], [W - 28, 28], [28, H - 28], [W - 28, H - 28]]) {
      ctx.fillStyle = '#c89b48';
      ctx.beginPath();
      ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3b2a14';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx - 3.5, sy - 3.5);
      ctx.lineTo(sx + 3.5, sy + 3.5);
      ctx.stroke();
    }

    const maxTextW = W - 68; // 444px safe interior width
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const fitFont = (text, weight, maxPx, minPx, family) => {
      let px = maxPx;
      while (px > minPx) {
        ctx.font = `${weight} ${px}px ${family}`;
        if (ctx.measureText(text).width <= maxTextW) break;
        px -= 1;
      }
      return px;
    };

    // 1. Top room / hall header
    ctx.fillStyle = '#d8b46c';
    fitFont(header, '600', 17, 12, '"Trebuchet MS", Helvetica, sans-serif');
    ctx.fillText(header, W * 0.5, 41, maxTextW);

    // 2. Main Department Title (1 or 2 balanced lines, guaranteed auto-fitted)
    const upperDept = dept.toUpperCase();
    let lines = [upperDept];
    if (upperDept.length > 18 && upperDept.includes(' ')) {
      const words = upperDept.split(/\s+/);
      let bestSplit = 1;
      let bestDiff = Infinity;
      for (let k = 1; k < words.length; k++) {
        const l1 = words.slice(0, k).join(' ');
        const l2 = words.slice(k).join(' ');
        const diff = Math.abs(l1.length - l2.length);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestSplit = k;
        }
      }
      lines = [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
    }

    ctx.fillStyle = '#f7ebd2';
    if (lines.length === 1) {
      fitFont(lines[0], 'bold', 33, 16, 'Georgia, "Times New Roman", serif');
      ctx.fillText(lines[0], W * 0.5, 108, maxTextW);
    } else {
      const p1 = fitFont(lines[0], 'bold', 27, 15, 'Georgia, "Times New Roman", serif');
      const p2 = fitFont(lines[1], 'bold', 27, 15, 'Georgia, "Times New Roman", serif');
      const sharedPx = Math.min(p1, p2);
      ctx.font = `bold ${sharedPx}px Georgia, "Times New Roman", serif`;
      ctx.fillText(lines[0], W * 0.5, 91, maxTextW);
      ctx.fillText(lines[1], W * 0.5, 125, maxTextW);
    }

    // Thin brass divider rule with center diamond
    const ruleY = 158;
    ctx.strokeStyle = 'rgba(212, 170, 90, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(74, ruleY);
    ctx.lineTo(W * 0.5 - 12, ruleY);
    ctx.moveTo(W * 0.5 + 12, ruleY);
    ctx.lineTo(W - 74, ruleY);
    ctx.stroke();
    ctx.fillStyle = '#d4aa5a';
    ctx.beginPath();
    ctx.moveTo(W * 0.5, ruleY - 4.5);
    ctx.lineTo(W * 0.5 + 5.5, ruleY);
    ctx.lineTo(W * 0.5, ruleY + 4.5);
    ctx.lineTo(W * 0.5 - 5.5, ruleY);
    ctx.closePath();
    ctx.fill();

    // 3. Bottom space-role subtitle
    ctx.fillStyle = '#cbb997';
    fitFont(subtitle, '600', 17, 12, '"Trebuchet MS", Helvetica, sans-serif');
    ctx.fillText(subtitle, W * 0.5, 184, maxTextW);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.44,
      metalness: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.doorSignMatCache.set(cacheKey, mat);
    return mat;
  }

  pointInPoly(x, z, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], zi = pts[i][1];
      const xj = pts[j][0], zj = pts[j][1];
      const intersect = ((zi > z) !== (zj > z)) && (x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  // Point-in-polygon room lookup for HUD (respects doughnut corridor holes)
  findRoomAt(floorId, x, z) {
    const fl = this.world.floors.find((f) => f.id === floorId);
    if (!fl || !fl.rooms) return null;
    for (const r of fl.rooms) {
      if (this.pointInPoly(x, z, r.polygon)) {
        if (r.holes && r.holes.some((h) => this.pointInPoly(x, z, h))) continue;
        return r;
      }
    }
    return null;
  }
}
