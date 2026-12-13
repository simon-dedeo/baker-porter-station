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

// Exact Sutherland-Hodgman half-plane polygon clipper for splitting indexed floor/ceiling slabs
// along razor-straight architectural boundaries without dropping skinny triangles or altering winding!
function clipPolyAxis(poly, axisKey, cutVal, keepGte) {
  const out = [];
  const n = poly.length;
  if (n < 3) return out;
  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % n];
    const da = a[axisKey] - cutVal;
    const db = b[axisKey] - cutVal;
    const inA = keepGte ? da >= -1e-7 : da <= 1e-7;
    const inB = keepGte ? db >= -1e-7 : db <= 1e-7;
    if (inA && inB) {
      out.push(b);
    } else if (inA && !inB) {
      const t = da / (da - db);
      out.push({
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        z: a.z + (b.z - a.z) * t,
        nx: a.nx + (b.nx - a.nx) * t,
        ny: a.ny + (b.ny - a.ny) * t,
        nz: a.nz + (b.nz - a.nz) * t,
        u: a.u + (b.u - a.u) * t,
        v: a.v + (b.v - a.v) * t,
      });
    } else if (!inA && inB) {
      const t = da / (da - db);
      out.push({
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        z: a.z + (b.z - a.z) * t,
        nx: a.nx + (b.nx - a.nx) * t,
        ny: a.ny + (b.ny - a.ny) * t,
        nz: a.nz + (b.nz - a.nz) * t,
        u: a.u + (b.u - a.u) * t,
        v: a.v + (b.v - a.v) * t,
      });
      out.push(b);
    }
  }
  return out;
}

function trisToBufferGeo(tris) {
  if (!tris || tris.length === 0) return null;
  const vCount = tris.length * 3;
  const pos = new Float32Array(vCount * 3);
  const nrm = new Float32Array(vCount * 3);
  const uv = new Float32Array(vCount * 2);
  const idx = new Uint32Array(vCount);
  let vi = 0;
  for (const [p0, p1, p2] of tris) {
    for (const p of [p0, p1, p2]) {
      pos[vi * 3] = p.x;
      pos[vi * 3 + 1] = p.y;
      pos[vi * 3 + 2] = p.z;
      nrm[vi * 3] = p.nx;
      nrm[vi * 3 + 1] = p.ny;
      nrm[vi * 3 + 2] = p.nz;
      uv[vi * 2] = p.u;
      uv[vi * 2 + 1] = p.v;
      idx[vi] = vi;
      vi++;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

function splitGeoByXZBox(geo, xMin, xMax, zMin, zMax) {
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  const idx = geo.index ? geo.index.array : null;
  const insideTris = [];
  const outsideTris = [];

  const getV = (i) => ({
    x: pos.getX(i),
    y: pos.getY(i),
    z: pos.getZ(i),
    nx: nrm ? nrm.getX(i) : 0,
    ny: nrm ? nrm.getY(i) : 1,
    nz: nrm ? nrm.getZ(i) : 0,
    u: uv ? uv.getX(i) : 0,
    v: uv ? uv.getY(i) : 0,
  });

  const pushFan = (arr, poly) => {
    for (let k = 1; k + 1 < poly.length; k++) {
      arr.push([poly[0], poly[k], poly[k + 1]]);
    }
  };

  const triCount = idx ? idx.length : pos.count;
  for (let t = 0; t < triCount; t += 3) {
    const i0 = idx ? idx[t] : t;
    const i1 = idx ? idx[t + 1] : t + 1;
    const i2 = idx ? idx[t + 2] : t + 2;
    const tri = [getV(i0), getV(i1), getV(i2)];

    const west = clipPolyAxis(tri, 'x', xMin, false);
    if (west.length >= 3) pushFan(outsideTris, west);
    const geXMin = clipPolyAxis(tri, 'x', xMin, true);
    if (geXMin.length < 3) continue;

    const east = clipPolyAxis(geXMin, 'x', xMax, true);
    if (east.length >= 3) pushFan(outsideTris, east);
    const midX = clipPolyAxis(geXMin, 'x', xMax, false);
    if (midX.length < 3) continue;

    const north = clipPolyAxis(midX, 'z', zMin, false);
    if (north.length >= 3) pushFan(outsideTris, north);
    const geZMin = clipPolyAxis(midX, 'z', zMin, true);
    if (geZMin.length < 3) continue;

    const south = clipPolyAxis(geZMin, 'z', zMax, true);
    if (south.length >= 3) pushFan(outsideTris, south);
    const boxIn = clipPolyAxis(geZMin, 'z', zMax, false);
    if (boxIn.length >= 3) pushFan(insideTris, boxIn);
  }

  geo.dispose();
  return {
    inside: trisToBufferGeo(insideTris),
    outside: trisToBufferGeo(outsideTris),
  };
}

/**
 * Continuous vertex-shared 3D mitered arch ring in the YZ plane (sweeping North t=0 -> Crown t=PI/2 -> South t=PI).
 * Eliminates both BoxGeometry tangent-sign spikes and inter-segment coplanar Z-fighting at arch joints!
 */
function makeArchRingYZ(xMin, xMax, yCenter, zCenter, rInner, rOuter, thStart = 0, thEnd = Math.PI, segs = 24, uScale = 0.34, includeExtrados = false) {
  const pos = [];
  const nrm = [];
  const uv = [];
  const idx = [];
  const pushQuad = (ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, ny, nz, u0, v0, u1, v1, flip) => {
    const base = pos.length / 3;
    pos.push(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz);
    nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
    uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
    if (flip) idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
    else idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  const rMid = (rInner + rOuter) * 0.5;
  const thick = rOuter - rInner;
  const xSpan = xMax - xMin;
  for (let i = 0; i < segs; i++) {
    const t0 = thStart + (i / segs) * (thEnd - thStart);
    const t1 = thStart + ((i + 1) / segs) * (thEnd - thStart);
    const tm = (t0 + t1) * 0.5;
    const yi0 = yCenter + Math.sin(t0) * rInner, zi0 = zCenter - Math.cos(t0) * rInner;
    const yo0 = yCenter + Math.sin(t0) * rOuter, zo0 = zCenter - Math.cos(t0) * rOuter;
    const yi1 = yCenter + Math.sin(t1) * rInner, zi1 = zCenter - Math.cos(t1) * rInner;
    const yo1 = yCenter + Math.sin(t1) * rOuter, zo1 = zCenter - Math.cos(t1) * rOuter;
    const s0 = t0 * rMid * uScale;
    const s1 = t1 * rMid * uScale;

    // -X side face (normal -1, 0, 0) & +X side face (normal +1, 0, 0)
    pushQuad(xMin, yi0, zi0, xMin, yo0, zo0, xMin, yo1, zo1, xMin, yi1, zi1, -1, 0, 0, 0, s0, thick * uScale, s1, true);
    pushQuad(xMax, yi0, zi0, xMax, yo0, zo0, xMax, yo1, zo1, xMax, yi1, zi1, 1, 0, 0, 0, s0, thick * uScale, s1, false);
    // Intrados underside face (normal pointing inward toward arch center: 0, -sin(tm), +cos(tm))
    pushQuad(xMin, yi0, zi0, xMax, yi0, zi0, xMax, yi1, zi1, xMin, yi1, zi1, 0, -Math.sin(tm), Math.cos(tm), 0, s0, xSpan * uScale, s1, false);
    if (includeExtrados) {
      pushQuad(xMin, yo0, zo0, xMax, yo0, zo0, xMax, yo1, zo1, xMin, yo1, zo1, 0, Math.sin(tm), -Math.cos(tm), 0, s0, xSpan * uScale, s1, true);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nrm), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  return g;
}

/**
 * Continuous vertex-shared 3D mitered arch ring in the XY plane (sweeping West a=0 -> Crown a=PI/2 -> East a=PI).
 */
function makeArchRingXY(zMin, zMax, xCenter, yBaseFn, rInner, riseInner, thickness, segs = 16, uScale = 0.34, includeExtrados = true) {
  const pos = [];
  const nrm = [];
  const uv = [];
  const idx = [];
  const pushQuad = (ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, ny, nz, u0, v0, u1, v1, flip) => {
    const base = pos.length / 3;
    pos.push(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz);
    nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
    uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
    if (flip) idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
    else idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  const rOuter = rInner + thickness;
  const riseOuter = riseInner + thickness;
  const zSpan = zMax - zMin;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI;
    const a1 = ((i + 1) / segs) * Math.PI;
    const am = (a0 + a1) * 0.5;
    const xi0 = xCenter - Math.cos(a0) * rInner, yi0 = yBaseFn(xi0) + Math.sin(a0) * riseInner;
    const xo0 = xCenter - Math.cos(a0) * rOuter, yo0 = yBaseFn(xo0) + Math.sin(a0) * riseOuter;
    const xi1 = xCenter - Math.cos(a1) * rInner, yi1 = yBaseFn(xi1) + Math.sin(a1) * riseInner;
    const xo1 = xCenter - Math.cos(a1) * rOuter, yo1 = yBaseFn(xo1) + Math.sin(a1) * riseOuter;
    const s0 = a0 * rInner * uScale;
    const s1 = a1 * rInner * uScale;

    // -Z face (normal 0, 0, -1) & +Z face (normal 0, 0, +1)
    pushQuad(xi0, yi0, zMin, xo0, yo0, zMin, xo1, yo1, zMin, xi1, yi1, zMin, 0, 0, -1, 0, s0, thickness * uScale, s1, false);
    pushQuad(xi0, yi0, zMax, xo0, yo0, zMax, xo1, yo1, zMax, xi1, yi1, zMax, 0, 0, 1, 0, s0, thickness * uScale, s1, true);
    // Intrados face (normal +cos(am), -sin(am), 0)
    pushQuad(xi0, yi0, zMin, xi0, yi0, zMax, xi1, yi1, zMax, xi1, yi1, zMin, Math.cos(am), -Math.sin(am), 0, 0, s0, zSpan * uScale, s1, true);
    if (includeExtrados) {
      pushQuad(xo0, yo0, zMin, xo0, yo0, zMax, xo1, yo1, zMax, xo1, yo1, zMin, -Math.cos(am), Math.sin(am), 0, 0, s0, zSpan * uScale, s1, false);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nrm), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  return g;
}

// Shared Baker East Atrium <-> Floor 2 (Rooms 259 & 260) Clerestory Lunette Geometry
const ATRIUM_LUNETTE_XC = 147.05;
const ATRIUM_LUNETTE_RAD = 2.25;      // spans x = 144.80 .. 149.30
const ATRIUM_LUNETTE_SEGS = 16;
const ATRIUM_LUNETTE_RM_SILL = 0.34;  // above y2(x) (= y1(x) + 4.74)
const ATRIUM_LUNETTE_RM_RISE = 1.90;  // crown at y2(x) + 2.24 (= y1(x) + 6.64)
const ATRIUM_LUNETTE_ATR_SILL = 4.56; // matches VAULT_SPRING_H above y1(x)
const ATRIUM_LUNETTE_ATR_RISE = 2.08; // crown at y1(x) + 6.64 (matches room crown!)
const ATRIUM_LUNETTE_Z_RM_N = -7.223; // Room 259 south wall
const ATRIUM_LUNETTE_Z_RM_S = 1.831;  // Room 260 north wall

// Two-Story Suite 219 / Suite 319 Orb Containment Mezzanine Well (Floor 2 <-> Floor 3)
const ORB_WELL_X0 = -119.08;
const ORB_WELL_X1 = -110.22; // 8.86m open span (clears west -119.21 & east -108.97 doors)
const ORB_WELL_Z0 = -3.40;   // leaves 1.026m north catwalk [-4.426..-3.40]
const ORB_WELL_Z1 = -1.98;   // leaves 1.017m south catwalk [-1.98..-0.963]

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
    this.builtExteriorShells = new Map(); // floorId -> { group, rotunda319Group, atriumPortalGroup }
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
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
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
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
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
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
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
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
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
      restroomDoorWood: new THREE.MeshStandardMaterial({
        map: tex.woodDoorMap,
        color: '#6b4428',
        roughness: 0.48,
        metalness: 0.08,
      }),
      restroomDoorPanel: new THREE.MeshStandardMaterial({
        map: tex.woodDoorMap,
        color: '#4b2d18',
        roughness: 0.56,
        metalness: 0.06,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
      elevatorDoorBronze: new THREE.MeshStandardMaterial({
        map: tex.brassPlateMap,
        color: '#7a5d3a',
        roughness: 0.34,
        metalness: 0.76,
      }),
      elevatorDoorRecess: new THREE.MeshStandardMaterial({
        map: tex.brassPlateMap,
        color: '#523c23',
        roughness: 0.42,
        metalness: 0.68,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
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
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      entranceMatRunner: new THREE.MeshStandardMaterial({
        color: '#25282b',
        roughness: 0.92,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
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
      exteriorWindowGlow: new THREE.MeshStandardMaterial({
        color: '#e6d4b0',
        emissive: '#ffcb7d',
        emissiveIntensity: 0.34,
        roughness: 0.26,
      }),
      exteriorRoofTile: new THREE.MeshStandardMaterial({
        map: tex.guastavinoMap,
        color: '#9e583b',
        roughness: 0.78,
        metalness: 0.06,
        polygonOffset: true,
        polygonOffsetFactor: 3,
        polygonOffsetUnits: 3,
      }),
      hullFoundationStone: new THREE.MeshStandardMaterial({
        map: tex.limestoneMap,
        color: '#9a9180',
        roughness: 0.82,
        metalness: 0.08,
      }),
      hullPlinthDouble: new THREE.MeshStandardMaterial({
        map: tex.limestoneMap,
        color: '#9a9180',
        roughness: 0.82,
        metalness: 0.08,
        side: THREE.DoubleSide,
      }),
      milkGlassGlobe: new THREE.MeshStandardMaterial({
        color: '#fff5df',
        emissive: '#ffd28a',
        emissiveIntensity: 0.95,
        roughness: 0.24,
      }),
      dietrichBuffBrick: new THREE.MeshStandardMaterial({
        map: tex.creamGlazedBrickMap,
        color: '#e2d8c0',
        roughness: 0.78,
        metalness: 0.03,
      }),
      terracottaLoggiaBrick: new THREE.MeshStandardMaterial({
        map: tex.brickMap,
        color: '#b46244',
        roughness: 0.80,
        metalness: 0.04,
      }),
      dietrichGreenMullion: new THREE.MeshStandardMaterial({
        color: '#1b352c',
        roughness: 0.44,
        metalness: 0.24,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
      patinatedCopper: new THREE.MeshStandardMaterial({
        map: tex.brassPlateMap,
        color: '#2b5e4e',
        roughness: 0.46,
        metalness: 0.36,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
      planterFoliage: new THREE.MeshStandardMaterial({
        color: '#2c5830',
        roughness: 0.88,
        metalness: 0.02,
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
    if (room.is219Suite || room.id === '319') return 'suite219Floor';
    if (room.spaceType === 'corridor' || room.spaceType === 'stairway' || room.spaceType === 'food') return 'terrazzoFloor';
    if (room.spaceType === 'lab' || room.spaceType === 'mechanical' || room.spaceType === 'restroom' || room.spaceType === 'utility') return 'labFloor';
    return 'parquetFloor';
  }

  _pickWallMat(room, isExterior) {
    if (room.is219Suite) return isExterior ? 'suite219ExtWall' : 'suite219Wall';
    if (room.spaceType === 'elevator') return isExterior ? 'exteriorBrickWall' : 'restroomDoorWood';
    if (room.spaceType === 'restroom') return isExterior ? 'exteriorBrickWall' : 'creamGlazedBrick';
    if (room.spaceType === 'auditorium') return 'auditoriumWall';
    if (room.spaceType === 'mechanical' || room.spaceType === 'telecom') return 'mechanicalWall';
    if (isExterior) return 'exteriorBrickWall';
    const d = (room.dept || '').toLowerCase();
    if (room.spaceType === 'lab' || d.includes('civil') || d.includes('mechanical') || d.includes('electrical')) return 'interiorBrickWall';
    if (d.includes('statistics') || d.includes('social & decision') || d.includes('psychology') || d.includes('neuroscience')) return 'sageWall';
    if (d.includes('architecture') || d.includes('design')) return 'galleryWall';
    if (d.includes('dean') || d.includes('registrar') || (d.includes('provost') && !d.includes('enrollment'))) return 'crimsonWall';
    if (d.includes('languages') || d.includes('cluster') || d.includes('network')) return 'slateWall';
    return 'plasterWall';
  }

  _pickCeilingMat(room) {
    if (room.is219Suite || room.id === '319' || room.spaceType === 'corridor' || room.spaceType === 'stairway') return 'guastavinoCeiling';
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
    const facadeSegs = [];   // outward-facing exterior/courtyard segments for watertight seam & corner sealing
    const pushFacadeSeg = (ax1, az1, ax2, az2, outNx, outNz, topH, isExt, bMap = null) => {
      const cdx = ax2 - ax1;
      const cdz = az2 - az1;
      if (Math.hypot(cdx, cdz) < 0.04) return;
      if (cdz * outNx - cdx * outNz < 0) {
        facadeSegs.push({ sx: ax2, sz: az2, ex: ax1, ez: az1, outNx, outNz, topH, isExt, bMap });
      } else {
        facadeSegs.push({ sx: ax1, sz: az1, ex: ax2, ez: az2, outNx, outNz, topH, isExt, bMap });
      }
    };
    const activeFIdx = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'].indexOf(floorId);
    const emitActiveStoryBeltCourses = (ax1, az1, ax2, az2, outNx, outNz, outTopH) => {
      const sLen = Math.hypot(ax2 - ax1, az2 - az1);
      if (sLen < 0.02) return;
      const y0 = baseY + this.getSlopeY(ax1);
      const y1 = baseY + this.getSlopeY(ax2);
      const ox1 = ax1 + outNx * 0.03, oz1 = az1 + outNz * 0.03;
      const ox2 = ax2 + outNx * 0.03, oz2 = az2 + outNz * 0.03;
      const cx1 = ax1 + outNx * 0.15, cz1 = az1 + outNz * 0.15;
      const cx2 = ax2 + outNx * 0.15, cz2 = az2 + outNz * 0.15;
      const sdx = (ax2 - ax1) / sLen, sdz = (az2 - az1) / sLen;
      const dotC = (-sdz) * outNx + sdx * outNz;
      const hasLower =
        activeFIdx > 0 &&
        this._hasLowerStoryAt(activeFIdx, (ax1 + ax2) * 0.5 - outNx * 0.18, (az1 + az2) * 0.5 - outNz * 0.18);
      const bands = hasLower ? [[outTopH - 0.188, outTopH - 0.008]] : [[-0.20, -0.02], [outTopH - 0.188, outTopH - 0.008]];
      for (const [bBot, bTop] of bands) {
        addGeo('corniceStone', makeSlopedQuad(cx1, cz1, y0 + bBot, y0 + bTop, cx2, cz2, y1 + bBot, y1 + bTop, outNx, outNz, 0.32, 0.32));
        const gCap = new THREE.BufferGeometry();
        const pCap = new Float32Array([ox1, y0 + bTop, oz1, ox2, y1 + bTop, oz2, cx2, y1 + bTop, cz2, cx1, y0 + bTop, cz1]);
        const nCap = new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]);
        const uvCap = new Float32Array([0, 0, sLen * 0.3, 0, sLen * 0.3, 0.15, 0, 0.15]);
        gCap.setAttribute('position', new THREE.BufferAttribute(pCap, 3));
        gCap.setAttribute('normal', new THREE.BufferAttribute(nCap, 3));
        gCap.setAttribute('uv', new THREE.BufferAttribute(uvCap, 2));
        gCap.setIndex(dotC < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
        addGeo('corniceStone', gCap);
      }
    };
    const nFlyers = Math.max(1, this.materials.flyerMats.length);
    // Coprime stride across all 34 CMU student posters + per-floor phase offset so every floor & corkboard mixes clubs!
    const flyerStride = nFlyers % 7 === 0 ? 5 : 7;
    let flyerCursor = ((flObj.index || 0) + 3) * 11;
    let fixtureSlot = ((flObj.index || 0) + 2) % 3;
    const nextFlyerMat = () => {
      const m = this.materials.flyerMats[(flyerCursor * flyerStride) % nFlyers];
      flyerCursor++;
      return m;
    };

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
          const isSm = op.kind === 'seamless';
          const halfW = Math.min(op.width * 0.5, L * (isSm ? 0.50 : 0.46));
          const pad0 = isSm ? 0.0 : 0.02;
          const oStart = Math.max(pad0, op.t * L - halfW);
          const oEnd = Math.min(L - pad0, op.t * L + halfW);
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
            const maxMergeW = best.kind === 'seamless'
              ? L2
              : (best.kind === 'open_wall'
                  ? Math.max(0.8, L2 - 0.10)
                  : ((best.kind === 'arch' || best.kind === 'orb_arch') ? 3.85 : 2.30));
            const padM = best.kind === 'seamless' ? 0.0 : 0.03;
            let merged = false;
            for (const exOp of dstList) {
              if (Math.abs(exOp.t - best.t2) * L2 < 0.95) {
                const a0 = Math.max(padM, Math.min(exOp.t * L2 - exOp.width * 0.5, best.t2 * L2 - best.ow * 0.5));
                const a1 = Math.min(L2 - padM, Math.max(exOp.t * L2 + exOp.width * 0.5, best.t2 * L2 + best.ow * 0.5));
                exOp.t = ((a0 + a1) * 0.5) / L2;
                exOp.width = Math.min(maxMergeW, a1 - a0);
                if (best.kind === 'seamless') exOp.kind = 'seamless';
                else if (best.kind === 'elevator_door') exOp.kind = 'elevator_door';
                merged = true;
                break;
              }
            }
            if (!merged) {
              dstList.push({ t: best.t2, width: Math.min(best.ow, L2 - (best.kind === 'seamless' ? 0.0 : 0.06)), kind: best.kind });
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
            // Real CAD corridor-to-corridor butt joints sit <= 0.78m apart; wider cavities belong to shafts/rooms!
            if (perp < -0.20 || perp > 0.78) continue;
            // Skip if an explicit opening already connects r1 and r2 nearby
            const alreadyLinked =
              syncedEdgeOps[ri].some((ops, idx) => r1.edges[idx].neighbor === rj && ops.length > 0) ||
              syncedEdgeOps[rj].some((ops, idx) => r2.edges[idx].neighbor === ri && ops.length > 0);
            if (alreadyLinked) continue;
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
      const rH = r.is219Suite ? 8.60 : (r.spaceType === 'auditorium' ? 5.2 : defaultH);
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
          const isSm = op.kind === 'seamless';
          const capFrac = isSm ? 0.50 : (op.kind === 'open_wall' ? 0.49 : 0.47);
          const halfW = Math.min(op.width * 0.5, L * capFrac);
          const pad0 = isSm ? 0.0 : 0.02;
          const s0 = Math.max(pad0, op.t * L - halfW);
          const s1 = Math.min(L - pad0, op.t * L + halfW);
          if (s1 - s0 >= 0.62) iv.push({ s0, s1, kind: op.kind });
        }
        iv.sort((a, b) => a.s0 - b.s0);
        const merged = [];
        for (const item of iv) {
          if (merged.length > 0 && item.s0 <= merged[merged.length - 1].s1 + 0.12) {
            merged[merged.length - 1].s1 = Math.max(merged[merged.length - 1].s1, item.s1);
            if (item.kind === 'seamless') merged[merged.length - 1].kind = 'seamless';
            else if (item.kind === 'elevator_door' && merged[merged.length - 1].kind !== 'seamless') merged[merged.length - 1].kind = 'elevator_door';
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
        const effKind = (opA.kind === 'seamless' || opB.kind === 'seamless')
          ? 'seamless'
          : ((opA.kind === 'open_wall' || opB.kind === 'open_wall')
              ? 'open_wall'
              : ((opA.kind === 'elevator_door' || opB.kind === 'elevator_door' || rA.spaceType === 'elevator' || rB.spaceType === 'elevator')
                  ? 'elevator_door'
                  : ((opA.kind === 'shaft_door' || opB.kind === 'shaft_door')
                      ? 'shaft_door'
                      : (bothCorr
                          ? 'arch'
                          : ((opA.kind === 'door' || opB.kind === 'door')
                              ? 'door'
                              : ((opA.kind === 'orb_arch' || opB.kind === 'orb_arch') ? 'orb_arch' : 'arch'))))));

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
      if (effKind === 'door' || effKind === 'elevator_door') {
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

      const roomH = room.is219Suite ? 8.60 : (room.spaceType === 'auditorium' ? 5.2 : defaultH);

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

      // Distinct elevation tiers across corridor / stairway / suite-gallery / utility / room slabs so overlapping CAD thresholds never Z-fight
      const isSuiteGallerySlab = Boolean(room.is219Suite || room.id === '319');
      const isStairSlab = room.spaceType === 'stairway';
      const isCorrSlab = room.spaceType === 'corridor' || room.spaceType === 'food';
      const isLabSlab = room.spaceType === 'lab' || room.spaceType === 'mechanical' || room.spaceType === 'restroom' || room.spaceType === 'utility';
      const floorBias = isStairSlab ? 0.018 : (isSuiteGallerySlab ? 0.014 : (isCorrSlab ? 0.010 : (room.spaceType === 'elevator' ? 0.006 : (isLabSlab ? 0.004 : 0.0))));
      const ceilBias = isStairSlab ? -0.022 : (isSuiteGallerySlab ? -0.016 : (room.spaceType === 'corridor' ? -0.012 : 0.0));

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
      if (floorId === '1' && room.id === '176') {
        // Exact vertical-plane split at x = 135.33: Baker East Foyer gets red quarry tile, west spine keeps terrazzo!
        const { inside: eastFoyerFloor, outside: westSpineFloor } = splitGeoByXZBox(
          floorGeo,
          135.33,
          160.0,
          -6.75,
          2.50
        );
        if (westSpineFloor) addGeo('terrazzoFloor', westSpineFloor);
        if (eastFoyerFloor) addGeo('bakerQuarryFloor', eastFoyerFloor);
      } else if (floorId === '3' && room.id === '319') {
        // Carve open two-story Mezzanine Atrium Well down into Floor 2's Suite 219 Orb Sanctuary!
        const { outside: galleryFloor } = splitGeoByXZBox(
          floorGeo,
          ORB_WELL_X0,
          ORB_WELL_X1,
          ORB_WELL_Z0,
          ORB_WELL_Z1
        );
        if (galleryFloor) addGeo(this._pickFloorMat(room), galleryFloor);
      } else if (floorId === '3' && room.id === '380') {
        // Carve open hoistway shaft behind a 0.68m inspection sill ledge (z = -5.525 .. -6.22) so players can look & drop into the Floor 2 lift cab!
        const { outside: sillFloor } = splitGeoByXZBox(floorGeo, -104.80, -102.22, -9.14, -6.22);
        if (sillFloor) addGeo(this._pickFloorMat(room), sillFloor);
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
      // Flip triangle winding after Z negation so normal points strictly downward (-Y)
      const cIdx = ceilGeo.index.array;
      for (let i = 0; i < cIdx.length; i += 3) {
        const tmp = cIdx[i + 1];
        cIdx[i + 1] = cIdx[i + 2];
        cIdx[i + 2] = tmp;
      }
      ceilGeo.computeVertexNormals();
      if (floorId === '1' && room.id === '176') {
        // Open ONLY the exact Baker East Foyer & Balcony Soffit rectangle (x >= 135.33, z in [-5.69, 1.77]);
        // Floor 2 (275) stops at x = 139.672 and keeps 100% of its y2 + 4.20m ceiling!
        const { outside: keptCeil } = splitGeoByXZBox(ceilGeo, 135.33, 160.0, -5.69, 1.77);
        if (keptCeil) addGeo(this._pickCeilingMat(room), keptCeil);
      } else if (
        (floorId === '2' && room.id === '279') ||
        (floorId === '1' && room.id === '175') ||
        (floorId === 'A' && room.id === 'A49')
      ) {
        // Open emergency roof access hatch in the Porter West Lift cab ceiling on all 3 stops (A, 1, 2)
        // so dropping down Floor 3 Room 380 lands through the hatch on whichever floor the cab is parked!
        const hx = room.id === '175' ? -103.56 : (room.id === 'A49' ? -103.66 : -103.71);
        const hz = room.id === '175' ? -7.34 : -7.39;
        const { outside: keptCabCeil } = splitGeoByXZBox(ceilGeo, hx - 0.47, hx + 0.47, hz - 0.47, hz + 0.47);
        if (keptCabCeil) addGeo(this._pickCeilingMat(room), keptCabCeil);
      } else {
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
          Math.min(z1, z2) > -5.18 &&
          Math.max(z1, z2) < 0.25;
        const isBakerBalconyEdge2 =
          floorId === '2' &&
          room.id === '275' &&
          x1 > 139.60 &&
          x2 > 139.60 &&
          Math.min(z1, z2) >= -5.30 &&
          Math.max(z1, z2) <= 1.65;
        // Full-height dark-bronze mullioned glass storefronts for Philosophy (BH 161), Dietrich Advising (BH 160),
        // AND Floor 3 Suite 319A–319H interior observation windows overlooking the Suite 219 Orb Containment Well!
        const edgeNbr = edge.neighbor != null ? flObj.rooms[edge.neighbor] : null;
        const is319GalleryWall =
          floorId === '3' &&
          room.id === '319' &&
          !exterior &&
          Boolean(edgeNbr && edgeNbr.id.startsWith('319'));
        const is319OfficeInnerWall =
          floorId === '3' &&
          room.id !== '319' &&
          room.id.startsWith('319') &&
          !exterior &&
          (Boolean(edgeNbr && edgeNbr.id === '319') ||
            (eMidX >= -121.35 &&
              eMidX <= -106.35 &&
              (Math.abs(eMidZ - (-4.68)) < 0.20 ||
                Math.abs(eMidZ - (-0.70)) < 0.20 ||
                (Math.abs(eMidX - (-121.31)) < 0.20 && eMidZ >= -4.70 && eMidZ <= -0.70) ||
                (Math.abs(eMidX - (-106.42)) < 0.20 && eMidZ >= -4.70 && eMidZ <= -0.70))));
        const isStorefrontFoyerSide =
          is319GalleryWall ||
          (floorId === '1' &&
            room.id === '176' &&
            eMidX > 144.15 &&
            eMidX < 149.90 &&
            (eMidZ < -5.65 || eMidZ > 1.35));
        const isStorefrontRoomSide =
          is319OfficeInnerWall ||
          (floorId === '1' &&
            ((room.id === '161' && eMidX > 144.40 && eMidX < 149.70 && eMidZ > -7.02) ||
             (room.id === '160' && eMidX > 144.40 && eMidX < 149.70 && eMidZ < 1.85)));

        // Seal any missing short polygon jog (< 0.50m) dropped during CAD extraction so ZERO vertical wall slits exist!
        if (nextEdge && !isBakerEastPortal1 && !isBakerBalconyEdge2) {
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
            if (exterior || nextEdge.exterior) {
              addGeo(
                'exteriorBrickWall',
                makeSlopedQuad(
                  x2 - gInx * 0.03, z2 - gInz * 0.03, gy1 - 0.18, gy1 + roomH + 0.19,
                  nextEdge.x1 - gInx * 0.03, nextEdge.z1 - gInz * 0.03, gy2 - 0.18, gy2 + roomH + 0.19,
                  -gInx, -gInz, 0.35, 0.35
                )
              );
            }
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
          // Floor 2 English 259 (z=-7.223) & 260 (z=+1.831) walls back directly onto the double-height Baker East Atrium!
          // Cut a real semicircular arched clerestory opening with clear transparent glass looking out into the Guastavino
          // Atrium vault and down onto the Floor 1 quarry-tile entrance foyer!
          const isAtriumBackingWall2 =
            floorId === '2' &&
            ((room.id === '259' && Math.abs(eMidZ + 7.22) < 0.25 && eMidX > 139.4 && eMidX < 152.0) ||
             (room.id === '260' && Math.abs(eMidZ - 1.83) < 0.25 && eMidX > 139.0 && eMidX < 152.5));
          if (isAtriumBackingWall2) {
            const xMinW = Math.min(x1, x2);
            const xMaxW = Math.max(x1, x2);
            const wzWall = room.id === '259' ? ATRIUM_LUNETTE_Z_RM_N : ATRIUM_LUNETTE_Z_RM_S;
            const lxC = ATRIUM_LUNETTE_XC;
            const lRad = ATRIUM_LUNETTE_RAD;
            const xL = lxC - lRad;
            const xR = lxC + lRad;
            const sillH = ATRIUM_LUNETTE_RM_SILL;
            const lRise = ATRIUM_LUNETTE_RM_RISE;
            const y2At = (wx) => baseY + this.getSlopeY(wx);

            if (xMinW < xL - 0.05 && xMaxW > xR + 0.05) {
              // Left & right full-height wall piers flanking the semicircular lunette cutout
              addGeo(
                baseWallMat,
                makeSlopedQuad(xMinW, wzWall, y2At(xMinW), y2At(xMinW) + roomH, xL, wzWall, y2At(xL), y2At(xL) + roomH, 0, inz, 0.26, 1.0 / roomH, xMinW * 0.26, 0)
              );
              addGeo(
                baseWallMat,
                makeSlopedQuad(xR, wzWall, y2At(xR), y2At(xR) + roomH, xMaxW, wzWall, y2At(xMaxW), y2At(xMaxW) + roomH, 0, inz, 0.26, 1.0 / roomH, xR * 0.26, 0)
              );
              // Baseboard / low sill wall strictly below the lunette opening
              addGeo(
                baseWallMat,
                makeSlopedQuad(xL, wzWall, y2At(xL), y2At(xL) + sillH, xR, wzWall, y2At(xR), y2At(xR) + sillH, 0, inz, 0.26, 1.0 / roomH, xL * 0.26, 0)
              );

              // Upper wall spandrel strips above the semicircular cutout + clear transparent glass fan!
              const lzGlass = wzWall + inz * 0.008;
              const yCenterBase = y2At(lxC) + sillH;
              for (let f = 0; f < ATRIUM_LUNETTE_SEGS; f++) {
                const a0 = (f / ATRIUM_LUNETTE_SEGS) * Math.PI;
                const a1 = ((f + 1) / ATRIUM_LUNETTE_SEGS) * Math.PI;
                const xa = lxC - Math.cos(a0) * lRad;
                const xb = lxC - Math.cos(a1) * lRad;
                const hA = sillH + lRise * Math.sin(a0);
                const hB = sillH + lRise * Math.sin(a1);
                const yBotA = y2At(xa) + hA;
                const yBotB = y2At(xb) + hB;
                const yTopA = y2At(xa) + roomH;
                const yTopB = y2At(xb) + roomH;

                const gSp = new THREE.BufferGeometry();
                const pSp = new Float32Array([
                  xa, yBotA, wzWall,
                  xb, yBotB, wzWall,
                  xb, yTopB, wzWall,
                  xa, yTopA, wzWall,
                ]);
                const nSp = new Float32Array([0, 0, inz, 0, 0, inz, 0, 0, inz, 0, 0, inz]);
                const uvSp = new Float32Array([
                  xa * 0.26, hA / roomH,
                  xb * 0.26, hB / roomH,
                  xb * 0.26, 1.0,
                  xa * 0.26, 1.0,
                ]);
                gSp.setAttribute('position', new THREE.BufferAttribute(pSp, 3));
                gSp.setAttribute('normal', new THREE.BufferAttribute(nSp, 3));
                gSp.setAttribute('uv', new THREE.BufferAttribute(uvSp, 2));
                gSp.setIndex(inz > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
                addGeo(baseWallMat, gSp);

                // Clear transparent lunette glass wedge looking out onto Floor 1!
                const gFan = new THREE.BufferGeometry();
                const pFan = new Float32Array([
                  lxC, yCenterBase, lzGlass,
                  xa, yBotA, lzGlass,
                  xb, yBotB, lzGlass,
                ]);
                const nFan = new Float32Array([0, 0, inz, 0, 0, inz, 0, 0, inz]);
                const uvFan = new Float32Array([0.5, 0, 0.5 - 0.5 * Math.cos(a0), Math.sin(a0), 0.5 - 0.5 * Math.cos(a1), Math.sin(a1)]);
                gFan.setAttribute('position', new THREE.BufferAttribute(pFan, 3));
                gFan.setAttribute('normal', new THREE.BufferAttribute(nFan, 3));
                gFan.setAttribute('uv', new THREE.BufferAttribute(uvFan, 2));
                gFan.setIndex(inz > 0 ? [0, 1, 2] : [0, 2, 1]);
                addGeo('storefrontGlass', gFan);
              }
              // Continuous mitered dark-wood interior arch casing (proud of wzWall so zero Z-fighting!)
              {
                const zA = Math.min(wzWall + inz * 0.008, wzWall + inz * 0.062);
                const zB = Math.max(wzWall + inz * 0.008, wzWall + inz * 0.062);
                addGeo('woodTrim', makeArchRingXY(zA, zB, lxC, (wx) => y2At(wx) + sillH, lRad + 0.005, lRise + 0.005, 0.095, ATRIUM_LUNETTE_SEGS, 0.34, true));
              }
              addGeo('woodTrim', makeOrientedBox(lxC, yCenterBase - 0.03, wzWall + inz * 0.03, lRad * 2.08, 0.07, 0.10, 0));
              for (const mxOff of [-1.25, -0.42, 0.42, 1.25]) {
                const mh = Math.sqrt(Math.max(0.04, 1 - (mxOff / lRad) ** 2)) * lRise;
                const myBase = y2At(lxC + mxOff) + sillH;
                addGeo('darkBronzeMullion', makeOrientedBox(lxC + mxOff, myBase + mh * 0.5, lzGlass, 0.05, mh, 0.045, 0));
              }
              addGeo('darkBronzeMullion', makeOrientedBox(lxC, yCenterBase + 0.88, lzGlass, lRad * 1.82, 0.045, 0.045, 0));
            } else {
              addGeo(
                baseWallMat,
                makeSlopedQuad(x1, z1, yAt(0), yAt(0) + roomH, x2, z2, yAt(1), yAt(1) + roomH, inx, inz, 0.26, 1.0 / roomH)
              );
            }
            continue;
          }

          const isBakerEntrancePortal =
            floorId === '1' &&
            x1 > this.world.spawn.x - 1.5 &&
            x2 > this.world.spawn.x - 1.5 &&
            Math.abs((z1 + z2) * 0.5 - this.world.spawn.z) < 5.5;

          const isWindowlessExtRoom = room.spaceType === 'elevator' || room.spaceType === 'restroom';
          if (len >= 1.35 && !isWindowlessExtRoom) {
            // Narrow single centered portico bay for 160D & 161G outdoor Baker East Portico recess walls (matching BP-1-ESIM-Base.pdf!)
            const isEastPorticoSideBay1 =
              floorId === '1' &&
              x1 > 155.4 &&
              x2 > 155.4 &&
              Math.abs(z1 - z2) < 0.15 &&
              Math.abs(eMidZ) < 7.5;
            const bayCount = isEastPorticoSideBay1 ? 1 : Math.max(1, Math.floor((len - 0.35) / 2.25));
            const baySpan = (len - 0.4) / bayCount;
            const bayPad = isEastPorticoSideBay1 ? Math.max(0.14, (len - 0.4 - 1.24) * 0.5) : 0.14;
            const sillH = isBakerEntrancePortal ? 0.25 : 0.72;
            const winTop = Math.min(roomH - 0.32, isBakerEntrancePortal ? 3.55 : (room.is219Suite ? 5.6 : 3.38));

            // Outward-facing masonry facade (apron, window piers, top spandrel & stone belt-courses) so looking
            // across any courtyard at another wing of the active floor shows solid brick & stone from outside too!
            const isCentralDietrichPav =
              (floorId === 'A' || floorId === '1' || floorId === '2' || floorId === '3') &&
              eMidX > 153.0 &&
              eMidZ > -12.00 &&
              eMidZ < 8.55;
            const activeExtBrickMat =
              (floorId === 'A' || floorId === '1' || floorId === '2' || floorId === '3') &&
              (x1 > 143.0 || x2 > 143.0) &&
              eMidZ > -22.2 &&
              eMidZ < 17.6
                ? 'dietrichBuffBrick'
                : 'exteriorBrickWall';
            const activeMullionMat = activeExtBrickMat === 'dietrichBuffBrick' ? 'dietrichGreenMullion' : 'brassTrim';
            if (!isBakerEntrancePortal && !isCentralDietrichPav) {
              const outX1 = x1 - inx * 0.03, outZ1 = z1 - inz * 0.03;
              const outX2 = x2 - inx * 0.03, outZ2 = z2 - inz * 0.03;
              const outTopH = roomH + 0.19;
              addGeo(
                activeExtBrickMat,
                makeSlopedQuad(outX1, outZ1, yAt(0) - 0.005, yAt(0) + sillH, outX2, outZ2, yAt(1) - 0.005, yAt(1) + sillH, -inx, -inz, 0.35, 0.35)
              );
              addGeo(
                activeExtBrickMat,
                makeSlopedQuad(outX1, outZ1, yAt(0) + winTop, yAt(0) + outTopH, outX2, outZ2, yAt(1) + winTop, yAt(1) + outTopH, -inx, -inz, 0.35, 0.35)
              );
              emitActiveStoryBeltCourses(x1, z1, x2, z2, -inx, -inz, outTopH);
              pushFacadeSeg(x1, z1, x2, z2, -inx, -inz, outTopH, true);
            }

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
              const winStart = 0.2 + b * baySpan + bayPad;
              const winEnd = 0.2 + (b + 1) * baySpan - bayPad;
              const t0 = cursor / len;
              const t1 = winStart / len;
              const t2 = winEnd / len;

              // Solid masonry pier before this window (both inward & outward faces!)
              if (winStart - cursor > 0.002) {
                addGeo(
                  extWallMat,
                  makeSlopedQuad(
                    x1 + dx * cursor, z1 + dz * cursor, yAt(t0) + sillH, yAt(t0) + winTop,
                    x1 + dx * winStart, z1 + dz * winStart, yAt(t1) + sillH, yAt(t1) + winTop,
                    inx, inz, 0.35, 0.35
                  )
                );
                if (!isBakerEntrancePortal && !isCentralDietrichPav) {
                  addGeo(
                    activeExtBrickMat,
                    makeSlopedQuad(
                      x1 + dx * cursor - inx * 0.03, z1 + dz * cursor - inz * 0.03, yAt(t0) + sillH, yAt(t0) + winTop,
                      x1 + dx * winStart - inx * 0.03, z1 + dz * winStart - inz * 0.03, yAt(t1) + sillH, yAt(t1) + winTop,
                      -inx, -inz, 0.35, 0.35
                    )
                  );
                }
              }

              // Window bay: deep brass sill, carved outer stone sill, brass header, vertical astragal mullion, translucent starship glass!
              const wMid = (winStart + winEnd) * 0.5;
              const wWidth = winEnd - winStart;
              const tm = wMid / len;
              const wyBase = yAt(tm);
              const wx = x1 + dx * wMid - inx * 0.06;
              const wz = z1 + dz * wMid - inz * 0.06;

              // Brass window sill, carved outer limestone sill ledge (stepped cleanly below mullion sill!) & header
              addGeo(activeMullionMat, makeOrientedBox(wx, wyBase + sillH, wz, wWidth + 0.12, 0.09, 0.24, angleY));
              if (!isBakerEntrancePortal && !isCentralDietrichPav) {
                addGeo(
                  'corniceStone',
                  makeOrientedBox(x1 + dx * wMid - inx * 0.175, wyBase + sillH - 0.098, z1 + dz * wMid - inz * 0.175, wWidth + 0.26, 0.096, 0.21, angleY)
                );
              }
              addGeo(activeMullionMat, makeOrientedBox(wx, wyBase + winTop, wz, wWidth + 0.12, 0.10, 0.24, angleY));
              const isAsteroidBreachBay = floorId === '1' && room.id === '161F' && b === 1;
              if (isAsteroidBreachBay) {
                // Bent inward-splayed green window mullion stubs snapped by bolide impact!
                for (const [sy, stubH, tiltZ] of [[sillH + 0.24, 0.42, 0.38], [winTop - 0.26, 0.44, -0.44]]) {
                  const stub = makeOrientedBox(wx + inx * 0.14, wyBase + sy, wz + inz * 0.14, 0.055, stubH, 0.14, angleY);
                  stub.rotateZ(tiltZ);
                  addGeo(activeMullionMat, stub);
                }
                // Jagged shattered glass teeth clinging to frame perimeter around open hard-vacuum breach!
                const gx0 = x1 + dx * winStart - inx * 0.06, gz0 = z1 + dz * winStart - inz * 0.06;
                const gx1 = x1 + dx * winEnd - inx * 0.06, gz1 = z1 + dz * winEnd - inz * 0.06;
                const yBot = wyBase + sillH, yTopB = wyBase + winTop;
                const shardSpecs = [
                  [0.00, 0.00, 0.32, 0.00, 0.14, 0.42],
                  [0.64, 0.00, 1.00, 0.00, 0.84, 0.38],
                  [0.00, 1.00, 0.20, 0.58, 0.36, 1.00],
                  [0.62, 1.00, 0.80, 0.54, 1.00, 1.00],
                  [0.00, 0.22, 0.22, 0.48, 0.00, 0.72],
                  [1.00, 0.24, 1.00, 0.74, 0.78, 0.50],
                ];
                for (const [u0, v0, u1, v1, u2, v2] of shardSpecs) {
                  const gSh = new THREE.BufferGeometry();
                  const pSh = new Float32Array([
                    gx0 + (gx1 - gx0) * u0, yBot + (yTopB - yBot) * v0, gz0 + (gz1 - gz0) * u0,
                    gx0 + (gx1 - gx0) * u1, yBot + (yTopB - yBot) * v1, gz0 + (gz1 - gz0) * u1,
                    gx0 + (gx1 - gx0) * u2 + inx * 0.08, yBot + (yTopB - yBot) * v2, gz0 + (gz1 - gz0) * u2 + inz * 0.08,
                  ]);
                  const nSh = new Float32Array([inx, 0, inz, inx, 0, inz, inx, 0, inz]);
                  const uvSh = new Float32Array([u0, v0, u1, v1, u2, v2]);
                  gSh.setAttribute('position', new THREE.BufferAttribute(pSh, 3));
                  gSh.setAttribute('normal', new THREE.BufferAttribute(nSh, 3));
                  gSh.setAttribute('uv', new THREE.BufferAttribute(uvSh, 2));
                  gSh.setIndex([0, 1, 2]);
                  addGeo('windowGlass', gSh);
                }
              } else {
                // Center vertical brass mullion & horizontal transom bar (Victorian observatory style!)
                addGeo(activeMullionMat, makeOrientedBox(wx, wyBase + (sillH + winTop) * 0.5, wz, 0.065, winTop - sillH, 0.16, angleY));
                addGeo(activeMullionMat, makeOrientedBox(wx, wyBase + sillH + (winTop - sillH) * 0.68, wz, wWidth, 0.055, 0.14, angleY));
              }
              // Side brass jambs (recessed +20mm inside the +0.15m outer belt-course plane to prevent facade Z-fighting)
              for (const s of [winStart, winEnd]) {
                const ts = s / len;
                addGeo(activeMullionMat, makeOrientedBox(x1 + dx * s - inx * 0.045, yAt(ts) + (sillH + winTop) * 0.5, z1 + dz * s - inz * 0.045, 0.07, winTop - sillH, 0.17, angleY));
              }

              // Authentic Baker-Porter cast-iron ribbed radiator tucked under perimeter windows!
              if (!isBakerEntrancePortal && wWidth >= 1.2 && b % 2 === 0) {
                const radX = x1 + dx * wMid + inx * 0.14;
                const radZ = z1 + dz * wMid + inz * 0.14;
                addGeo('radiatorIron', makeOrientedBox(radX, wyBase + 0.34, radZ, Math.min(1.05, wWidth * 0.65), 0.56, 0.16, angleY));
                addGeo('brassTrim', makeOrientedBox(radX, wyBase + 0.63, radZ, Math.min(1.10, wWidth * 0.68), 0.04, 0.18, angleY));
              }

              // Translucent viewport glass pane (omitted on shattered 161F bolide breach bay!)
              if (!isAsteroidBreachBay) {
                addGeo(
                  'windowGlass',
                  makeSlopedQuad(
                    x1 + dx * winStart - inx * 0.06, z1 + dz * winStart - inz * 0.06, yAt(t1) + sillH, yAt(t1) + winTop,
                    x1 + dx * winEnd - inx * 0.06, z1 + dz * winEnd - inz * 0.06, yAt(t2) + sillH, yAt(t2) + winTop,
                    inx, inz, 1, 1
                  )
                );
              }

              cursor = winEnd;
            }
            // Trailing masonry pier (both inward & outward faces!)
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
              if (!isBakerEntrancePortal && !isCentralDietrichPav) {
                addGeo(
                  activeExtBrickMat,
                  makeSlopedQuad(
                    x1 + dx * cursor - inx * 0.03, z1 + dz * cursor - inz * 0.03, yAt(tc) + sillH, yAt(tc) + winTop,
                    x2 - inx * 0.03, z2 - inz * 0.03, yAt(1) + sillH, yAt(1) + winTop,
                    -inx, -inz, 0.35, 0.35
                  )
                );
              }
            }
          } else {
            // Solid exterior wall (short corner pier or windowless restroom / elevator hoistway!)
            const isCentralDietrichPavSolid =
              (floorId === 'A' || floorId === '1' || floorId === '2' || floorId === '3') &&
              eMidX > 153.0 &&
              eMidZ > -12.00 &&
              eMidZ < 8.55;
            const activeSolidBrickMat =
              (floorId === 'A' || floorId === '1' || floorId === '2' || floorId === '3') &&
              (x1 > 143.0 || x2 > 143.0) &&
              eMidZ > -22.2 &&
              eMidZ < 17.6
                ? 'dietrichBuffBrick'
                : 'exteriorBrickWall';
            const inMat = isWindowlessExtRoom ? baseWallMat : extWallMat;
            const vScale = isWindowlessExtRoom ? 0.32 : 0.35;
            addGeo(
              inMat,
              makeSlopedQuad(x1, z1, yAt(0), yAt(0) + roomH, x2, z2, yAt(1), yAt(1) + roomH, inx, inz, 0.32, vScale)
            );
            if (!isBakerEntrancePortal && !isCentralDietrichPavSolid) {
              const outTopH = roomH + 0.19;
              addGeo(
                activeSolidBrickMat,
                makeSlopedQuad(x1 - inx * 0.03, z1 - inz * 0.03, yAt(0) - 0.005, yAt(0) + outTopH, x2 - inx * 0.03, z2 - inz * 0.03, yAt(1) - 0.005, yAt(1) + outTopH, -inx, -inz, 0.35, 0.35)
              );
              emitActiveStoryBeltCourses(x1, z1, x2, z2, -inx, -inz, outTopH);
              pushFacadeSeg(x1, z1, x2, z2, -inx, -inz, outTopH, true);
            }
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
            const isSm = match.effKind === 'seamless';
            const oStart = Math.max(isSm ? cur : cur + 0.01, match.ovStart);
            const oEnd = Math.min(isSm ? len : len - 0.01, match.ovEnd);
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
                  // Horizontal dark-bronze transom & muntin bars (deepened across 319 wall cavity so zero sill gap shows!)
                  const barDepth = is319GalleryWall ? 0.36 : 0.14;
                  const barCenterX = is319GalleryWall ? sfMidX - inx * 0.12 : sfMidX;
                  const barCenterZ = is319GalleryWall ? sfMidZ - inz * 0.12 : sfMidZ;
                  for (const barH of [0.38, 1.82, 2.58, 3.24, 3.86]) {
                    const dUse = (is319GalleryWall && (barH === 0.38 || barH === 3.86)) ? 0.38 : barDepth;
                    addGeo('darkBronzeMullion', makeOrientedBox(barCenterX, sfY + barH, barCenterZ, sfLen + 0.04, 0.055, dUse, angleY));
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

              // Clad any unflagged courtyard/lightwell/outer wall segment on its exterior side with Hornbostel brick & stone cornices,
              // and mark exposed runs as isExt:true so interior doorway carving can NEVER punch through an exterior/courtyard wall!
              if (!isBakerFoyer1 && (sp.e - sp.s) >= 0.08) {
                const outNx = -inx;
                const outNz = -inz;
                const outTopH = roomH + 0.19;
                const expRuns = this._extractExposedRuns(flObj, room, sx, sz, ex, ez, outNx, outNz);
                if (expRuns.length > 0) {
                  for (const er of expRuns) {
                    rawColliders.push({
                      x1: er.x1,
                      z1: er.z1,
                      x2: er.x2,
                      z2: er.z2,
                      nx: inx,
                      nz: inz,
                      isExt: Boolean(er.exposed),
                    });
                    if (!er.exposed) continue;
                    const erMidX = (er.x1 + er.x2) * 0.5;
                    const erMidZ = (er.z1 + er.z2) * 0.5;
                    if (
                      (floorId === 'A' || floorId === '1' || floorId === '2' || floorId === '3') &&
                      erMidX > 153.0 &&
                      erMidZ > -12.00 &&
                      erMidZ < 8.55
                    ) {
                      continue;
                    }
                    const ey0 = baseY + this.getSlopeY(er.x1);
                    const ey1 = baseY + this.getSlopeY(er.x2);
                    const expBrickMat =
                      (floorId === 'A' || floorId === '1' || floorId === '2' || floorId === '3') &&
                      (er.x1 > 143.0 || er.x2 > 143.0) &&
                      erMidZ > -22.2 &&
                      erMidZ < 17.6
                        ? 'dietrichBuffBrick'
                        : 'exteriorBrickWall';
                    addGeo(
                      expBrickMat,
                      makeSlopedQuad(
                        er.x1 + outNx * 0.03, er.z1 + outNz * 0.03, ey0 - 0.005, ey0 + outTopH,
                        er.x2 + outNx * 0.03, er.z2 + outNz * 0.03, ey1 - 0.005, ey1 + outTopH,
                        outNx, outNz, 0.35, 0.35
                      )
                    );
                    emitActiveStoryBeltCourses(er.x1, er.z1, er.x2, er.z2, outNx, outNz, outTopH);
                    pushFacadeSeg(er.x1, er.z1, er.x2, er.z2, outNx, outNz, outTopH, false);
                  }
                } else {
                  rawColliders.push({ x1: sx, z1: sz, x2: ex, z2: ez, nx: inx, nz: inz, isExt: false });
                }
              } else {
                rawColliders.push({ x1: sx, z1: sz, x2: ex, z2: ez, nx: inx, nz: inz, isExt: false });
              }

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

                    const isCork = (fixtureSlot % 3 !== 2) && segLen >= 4.2;
                    fixtureSlot++;
                    if (isCork) {
                      wallFixtures.push({ x: fx, z: fz, nx: inx, nz: inz, halfSpan: 1.05, kind: 'corkboard' });
                      addGeo('woodTrim', makeOrientedBox(fx + inx * 0.008, fy, fz + inz * 0.008, 1.88, 1.12, 0.032, angleY));
                      addGeo('corkBoard', makeOrientedBox(fx + inx * 0.022, fy, fz + inz * 0.022, 1.74, 0.98, 0.016, angleY));
                      for (let ci = 0; ci < 3; ci++) {
                        const off = [-0.54, 0.0, 0.54][ci];
                        const fm = nextFlyerMat();
                        const fmMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), fm);
                        const yJit = ci === 1 ? 0.045 : (ci === 0 ? -0.035 : -0.015);
                        fmMesh.position.set(
                          fx + dx * off + inx * (0.042 + ci * 0.002),
                          fy + yJit,
                          fz + dz * off + inz * (0.042 + ci * 0.002)
                        );
                        fmMesh.rotation.y = faceYaw;
                        fmMesh.rotation.z = (off * 0.07) + (((flyerCursor + ci) % 5) - 2) * 0.022;
                        group.add(fmMesh);
                      }
                    } else {
                      const sFrac = segLen >= 4.2 ? Math.min(0.86, frac + 0.16) : frac;
                      const sfx = sx + (ex - sx) * sFrac + inx * 0.022;
                      const sfz = sz + (ez - sz) * sFrac + inz * 0.022;
                      const sfy = baseY + this.getSlopeY(sfx) + 1.62;
                      wallFixtures.push({ x: sfx, z: sfz, nx: inx, nz: inz, halfSpan: 0.30, kind: 'flyer' });
                      const fm = nextFlyerMat();
                      const fmMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.58), fm);
                      fmMesh.position.set(sfx, sfy, sfz);
                      fmMesh.rotation.y = faceYaw;
                      fmMesh.rotation.z = ((flyerCursor % 5) - 2) * 0.025;
                      group.add(fmMesh);
                    }
                  }
                }
              }
            } else {
              // Opening! Add transom header above opening + full-depth watertight doorway/archway casing tunnel
              const openPartner = sp.partnerRi != null ? flObj.rooms[sp.partnerRi] : (edge.neighbor != null ? flObj.rooms[edge.neighbor] : null);
              const isElevatorDoor =
                sp.kind === 'elevator_door' ||
                room.spaceType === 'elevator' ||
                Boolean(openPartner && openPartner.spaceType === 'elevator');
              const isShaftDoor =
                sp.kind === 'shaft_door' ||
                (floorId === '3' && (room.id === '380' || Boolean(openPartner && openPartner.id === '380')));
              const isRestroomDoor =
                !isElevatorDoor &&
                !isShaftDoor &&
                (room.spaceType === 'restroom' || Boolean(openPartner && openPartner.spaceType === 'restroom'));
              const capH = sp.sharedRoomH || roomH;
              if (sp.kind === 'seamless') {
                // Non-existent blueprint area-divider line: zero wall, zero header, zero jambs!
                const mx = (sx + ex) * 0.5;
                const mz = (sz + ez) * 0.5;
                const my = baseY + this.getSlopeY(mx);
                const ow = sp.e - sp.s;
                let rOps = roomOpenings.get(room.id);
                if (!rOps) {
                  rOps = [];
                  roomOpenings.set(room.id, rOps);
                }
                rOps.push({ x: mx, z: mz, width: ow, partnerType: openPartner ? (openPartner.spaceType || '') : '', outNx: edge.nx, outNz: edge.nz });
                const halfCav = sp.perpDist * 0.5;
                const tx = mx + edge.nx * halfCav;
                const tz = mz + edge.nz * halfCav;
                doorPassages.push({ x: tx, z: tz, dx, dz, nx: edge.nx, nz: edge.nz, hw: ow * 0.5 + 0.06, hd: Math.max(0.32, halfCav + 0.22), halfCav });
                const dKey = `sm_${Math.round(tx * 2)}_${Math.round(tz * 2)}`;
                if (!doorDedup.has(dKey)) {
                  doorDedup.add(dKey);
                  const bridgeD = Math.max(0.18, sp.perpDist + 0.14);
                  addGeo(this._pickFloorMat(room), makeOrientedBox(tx, my - 0.014, tz, ow + 0.08, 0.024, bridgeD, angleY));
                  addGeo(this._pickCeilingMat(room), makeOrientedBox(tx, my + capH + 0.014, tz, ow + 0.08, 0.024, bridgeD, angleY));
                  if (sp.perpDist > 0.006) {
                    const yS = yAt(ts), yE = yAt(te);
                    addGeo(wallMat, makeSlopedQuad(sx, sz, yS, yS + capH, sx + edge.nx * sp.perpDist, sz + edge.nz * sp.perpDist, yS, yS + capH, dx, dz, 0.26, 1.0 / capH));
                    addGeo(wallMat, makeSlopedQuad(ex + edge.nx * sp.perpDist, ez + edge.nz * sp.perpDist, yE, yE + capH, ex, ez, yE, yE + capH, -dx, -dz, 0.26, 1.0 / capH));
                  }
                }
                continue;
              }
              const openH = (isElevatorDoor || isShaftDoor)
                ? 2.52
                : (isRestroomDoor
                    ? 2.58
                    : (sp.kind === 'open_wall'
                        ? Math.max(3.62, capH - 0.24)
                        : (sp.kind === 'orb_arch' ? Math.min(capH - 0.35, 4.8) : (sp.kind === 'arch' ? Math.min(capH - 0.35, 3.35) : 2.58))));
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
              // Adapt zero-perpDist doorway architrave depth around 0.14m CAD doorway notches (A17C, A14, A12, 208E)
              // so jamb/lintel faces never land coplanar with flanking room walls!
              let minTunnelD = 0.28;
              if (sp.perpDist < 0.04) {
                const nearStepIn = (rm, lo, hi) => (rm?.edges || []).some((se) =>
                  se.len >= lo && se.len <= hi &&
                  Math.abs(se.nx * edge.nx + se.nz * edge.nz) < 0.25 &&
                  (Math.hypot(se.x1 - edge.x1, se.z1 - edge.z1) < 0.04 ||
                   Math.hypot(se.x2 - edge.x1, se.z2 - edge.z1) < 0.04 ||
                   Math.hypot(se.x1 - edge.x2, se.z1 - edge.z2) < 0.04 ||
                   Math.hypot(se.x2 - edge.x2, se.z2 - edge.z2) < 0.04)
                );
                if (nearStepIn(room, 0.128, 0.154) || nearStepIn(openPartner, 0.128, 0.154)) {
                  const hasThin11 = nearStepIn(room, 0.092, 0.122) || nearStepIn(openPartner, 0.092, 0.122);
                  minTunnelD = hasThin11 ? 0.34 : 0.22;
                }
              }
              const tunnelD = Math.max(minTunnelD, sp.perpDist + 0.08);
              const tx = mx + edge.nx * halfCav;
              const tz = mz + edge.nz * halfCav;
              const passHalfW = Math.max(0.40, ow * 0.5 + 0.02);
              const passHalfD = Math.max(0.32, halfCav + 0.22);
              doorPassages.push({ x: tx, z: tz, dx, dz, nx: edge.nx, nz: edge.nz, hw: passHalfW, hd: passHalfD, halfCav });

              // Deduplicate physical door frames/leafs across paired walls at the tunnel midpoint
              const dKey = `${Math.round(tx * 1.1)}_${Math.round(tz * 1.1)}`;
              if (!doorDedup.has(dKey)) {
                doorDedup.add(dKey);
                const isStorefrontDoor = isStorefrontFoyerSide || isStorefrontRoomSide;
                const trimMat = sp.kind === 'orb_arch'
                  ? 'brassTrim'
                  : ((isStorefrontDoor || isElevatorDoor || isShaftDoor) ? 'darkBronzeMullion' : 'woodTrim');
                // Full-depth top lintel soffit, butt-jointed left & right jambs, AND watertight floor bridge sealing the entire wall cavity!
                const jambH = Math.max(0.40, openH - 0.04);
                addGeo(trimMat, makeOrientedBox(tx, my + openH + 0.04, tz, ow + 0.16, 0.16, tunnelD, angleY));
                addGeo(trimMat, makeOrientedBox(sx + edge.nx * halfCav, my + jambH * 0.5, sz + edge.nz * halfCav, 0.12, jambH, tunnelD, angleY));
                addGeo(trimMat, makeOrientedBox(ex + edge.nx * halfCav, my + jambH * 0.5, ez + edge.nz * halfCav, 0.12, jambH, tunnelD, angleY));
                if (isElevatorDoor || isShaftDoor) {
                  // Grooved brass hoistway threshold sill & polished outer brass architrave trim (butt-jointed at corners)
                  const eStileH = Math.max(0.40, openH + 0.071);
                  addGeo('brassTrim', makeOrientedBox(tx, my + 0.010, tz, ow + 0.20, 0.028, tunnelD + 0.10, angleY));
                  addGeo('brassTrim', makeOrientedBox(tx, my + openH + 0.13, tz, ow + 0.28, 0.07, tunnelD + 0.08, angleY));
                  addGeo('brassTrim', makeOrientedBox(sx + edge.nx * halfCav, my + 0.024 + eStileH * 0.5, sz + edge.nz * halfCav, 0.055, eStileH, tunnelD + 0.07, angleY));
                  addGeo('brassTrim', makeOrientedBox(ex + edge.nx * halfCav, my + 0.024 + eStileH * 0.5, ez + edge.nz * halfCav, 0.055, eStileH, tunnelD + 0.07, angleY));
                } else if (sp.bothCorr) {
                  addGeo('terrazzoFloor', makeOrientedBox(tx, my - 0.024, tz, ow + 0.24, 0.06, tunnelD + 0.10, angleY));
                } else if (sp.kind === 'open_wall') {
                  addGeo('woodTrim', makeOrientedBox(tx, my - 0.018, tz, ow + 0.16, 0.036, tunnelD + 0.06, angleY));
                } else {
                  addGeo('woodTrim', makeOrientedBox(tx, my + 0.008, tz, ow + 0.14, 0.024, tunnelD + 0.04, angleY));
                }

                // Add parting sliding doors (brushed bronze hoistway doors for elevators; walnut for restrooms; etched glass elsewhere!)
                if (isElevatorDoor || isShaftDoor || (sp.kind === 'door' && ow <= 2.35) || (isRestroomDoor && ow <= 2.45)) {
                  const doorGroup = new THREE.Group();
                  doorGroup.position.set(tx, my, tz);
                  doorGroup.rotation.y = angleY;

                  const halfW = Math.max(0.38, (ow - 0.12) * 0.5);
                  const leafH = openH - 0.08;
                  const slideDist = halfW * 0.92;

                  const makeSlidingLeaf = (side) => {
                    const leaf = new THREE.Group();
                    if (isElevatorDoor || isShaftDoor) {
                      // Solid satin-bronze elevator / hoistway door with crisp 12mm proud panels & 20mm brass stiles!
                      const slab = new THREE.Mesh(
                        new THREE.BoxGeometry(halfW - 0.008, leafH, 0.038),
                        this.materials.elevatorDoorBronze
                      );
                      slab.position.set(0, leafH * 0.5, 0);
                      leaf.add(slab);

                      const pW = Math.max(0.14, halfW - 0.14);
                      const loH = Math.max(0.42, leafH * 0.34);
                      const loP = new THREE.Mesh(
                        new THREE.BoxGeometry(pW, loH, 0.062),
                        this.materials.elevatorDoorRecess
                      );
                      loP.position.set(0, 0.20 + loH * 0.5, 0);
                      leaf.add(loP);

                      const hiH = Math.max(0.62, leafH * 0.46);
                      const hiP = new THREE.Mesh(
                        new THREE.BoxGeometry(pW, hiH, 0.062),
                        this.materials.elevatorDoorRecess
                      );
                      hiP.position.set(0, leafH - 0.16 - hiH * 0.5, 0);
                      leaf.add(hiP);

                      const kick = new THREE.Mesh(new THREE.BoxGeometry(halfW, 0.14, 0.078), this.materials.brassTrim);
                      kick.position.set(0, 0.07, 0);
                      leaf.add(kick);
                      const topBar = new THREE.Mesh(new THREE.BoxGeometry(halfW, 0.07, 0.078), this.materials.brassTrim);
                      topBar.position.set(0, leafH - 0.035, 0);
                      leaf.add(topBar);
                      const midRail = new THREE.Mesh(new THREE.BoxGeometry(halfW, 0.055, 0.078), this.materials.brassTrim);
                      midRail.position.set(0, 0.24 + loH + 0.06, 0);
                      leaf.add(midRail);
                      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.048, leafH, 0.082), this.materials.brassTrim);
                      seam.position.set(-side * (halfW * 0.5 - 0.024), leafH * 0.5, 0);
                      leaf.add(seam);
                      if (isShaftDoor) {
                        const warnMat = this._getShaftWarningMaterial(side < 0 ? 'door_left' : 'door_right');
                        for (const fzSign of [-1, 1]) {
                          const wPlate = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(0.28, halfW - 0.12), 0.24), warnMat);
                          wPlate.position.set(0, 1.48, fzSign * 0.050);
                          if (fzSign < 0) wPlate.rotation.y = Math.PI;
                          leaf.add(wPlate);
                        }
                      }
                    } else if (isRestroomDoor) {
                      // 100% opaque solid dark-walnut paneled door for public restrooms!
                      const slab = new THREE.Mesh(
                        new THREE.BoxGeometry(halfW - 0.01, leafH, 0.024),
                        this.materials.restroomDoorWood
                      );
                      slab.position.set(0, leafH * 0.5, 0);
                      leaf.add(slab);

                      const panelW = Math.max(0.14, halfW - 0.15);
                      const lowPanelH = Math.max(0.36, leafH * 0.36 - 0.24);
                      const lowPanel = new THREE.Mesh(
                        new THREE.BoxGeometry(panelW, lowPanelH, 0.062),
                        this.materials.restroomDoorPanel
                      );
                      lowPanel.position.set(0, 0.22 + lowPanelH * 0.5, 0);
                      leaf.add(lowPanel);

                      const hiPanelH = Math.max(0.55, leafH * 0.44);
                      const hiPanel = new THREE.Mesh(
                        new THREE.BoxGeometry(panelW, hiPanelH, 0.062),
                        this.materials.restroomDoorPanel
                      );
                      hiPanel.position.set(0, leafH - 0.12 - hiPanelH * 0.5, 0);
                      leaf.add(hiPanel);

                      // Brass kickplate, stiles & vertical push-plate
                      const kick = new THREE.Mesh(new THREE.BoxGeometry(halfW, 0.18, 0.078), this.materials.brassTrim);
                      kick.position.set(0, 0.09, 0);
                      leaf.add(kick);
                      const topBar = new THREE.Mesh(new THREE.BoxGeometry(halfW, 0.06, 0.076), this.materials.brassTrim);
                      topBar.position.set(0, leafH - 0.03, 0);
                      leaf.add(topBar);
                      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.045, leafH, 0.080), this.materials.brassTrim);
                      seam.position.set(-side * (halfW * 0.5 - 0.022), leafH * 0.5, 0);
                      leaf.add(seam);
                      const pushPlate = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.084), this.materials.brassTrim);
                      pushPlate.position.set(-side * Math.max(0.08, halfW * 0.5 - 0.09), 1.08, 0);
                      leaf.add(pushPlate);
                    } else {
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
                    }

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
                  const isSealedVacuumDoor =
                    floorId === '1' && (room.id === '161F' || Boolean(openPartner && openPartner.id === '161F'));
                  const partnerRoom = openPartner;
                  const signSpec = isShaftDoor
                    ? { header: '⚠ DANGER · ROOM 380', dept: 'Warning: Open Elevator Shaft', subtitle: 'NO 3RD FLOOR STOP · STEP CLEAR OF LEDGE' }
                    : isSealedVacuumDoor
                      ? { header: '⚠ HARD VACUUM · BH 161F', dept: 'Philosophy · Causal Inference', subtitle: 'BOLIDE HULL BREACH · 0.00 kPa · SEALED' }
                      : (isElevatorDoor ? null : this._pickDoorSignSpec(floorId, dKey, room, partnerRoom, halfW));
                  if (signSpec && capH - (openH + 0.14) >= 0.34) {
                    const plaqueW = Math.min(0.86, Math.max(0.44, Math.min(ow - 0.16, ow * 0.62)));
                    const plaqueH = Math.min(capH - openH - 0.18, plaqueW * (224 / 512));
                    const signMat = this._getDoorSignMaterial(signSpec);

                    const aIsHall = room.spaceType === 'corridor' || room.spaceType === 'stairway' || (isShaftDoor && room.id === '319H');
                    const bIsHall = partnerRoom && (partnerRoom.spaceType === 'corridor' || partnerRoom.spaceType === 'stairway' || (isShaftDoor && partnerRoom.id === '319H'));
                    // Center strictly on the clipped doorway midpoint (mx, mz) so recessed pocket doors never clip into side jamb walls!
                    const onSideB = !aIsHall && bIsHall;
                    const wallX = onSideB ? mx + edge.nx * sp.perpDist : mx;
                    const wallZ = onSideB ? mz + edge.nz * sp.perpDist : mz;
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
                    frontPlate.position.set(wallX + outNx * 0.045, plaqueY, wallZ + outNz * 0.045);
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
                    dx,
                    dz,
                    isElevator: isElevatorDoor,
                    isSealed: isSealedVacuumDoor,
                    liftId: null,
                    forceClosedUntil: 0,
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

    // Seal all partition-wall facade seams & outer corner bevels on the active floor!
    for (const br of this._chainFacadeSeamBridges(flObj, facadeSegs)) {
      const by0 = baseY + this.getSlopeY(br.ox1);
      const by1 = baseY + this.getSlopeY(br.ox2);
      const topH = Math.max(br.a.topH, br.b.topH);
      const seamMat =
        (floorId === 'A' || floorId === '1' || floorId === '2' || floorId === '3') &&
        br.ox1 > 143.0 &&
        br.oz1 > -22.2 &&
        br.oz1 < 17.6
          ? 'dietrichBuffBrick'
          : 'exteriorBrickWall';
      addGeo(
        seamMat,
        makeSlopedQuad(br.ox1, br.oz1, by0 - 0.005, by0 + topH, br.ox2, br.oz2, by1 - 0.005, by1 + topH, br.nx, br.nz, 0.35, 0.35)
      );
      if (br.rawDist >= 0.03) {
        emitActiveStoryBeltCourses(br.a.ex, br.a.ez, br.b.sx, br.b.sz, br.nx, br.nz, topH);
      }
    }

    // Baker Hall East Double-Height Guastavino Entrance Foyer & Floor 2 English Balcony Overlook!
    if (floorId === '1' || floorId === '2') {
      this._buildBakerEastAtrium(floorId, addGeo, group, lightAnchors);
    }

    // Suite 219 / Suite 319 Two-Story Orb Containment Rotunda & Mezzanine Atrium Well!
    if (floorId === '2' || floorId === '3') {
      this._buildOrb219TwoStoryAtrium(floorId, addGeo, rawColliders, lightAnchors);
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
  // MULTI-STORY EXTERIOR FACADE, STEPPED TERRACOTTA ROOFS & ORBITAL FOUNDATION HULL
  // Renders all non-active stories (B, A, 1, 2, 3, 4) outside exterior windows so
  // looking down or across courtyards shows the complete 6-story Hornbostel building!
  // =========================================================================
  _ensureFloorPolyGrid(flObj) {
    if (!flObj || flObj._polyGrid) return;
    const CELL = 2.5;
    const grid = new Map();
    for (const r of (flObj.rooms || [])) {
      const pts = r.polygon;
      if (!pts || pts.length < 3) continue;
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (let i = 0; i < pts.length; i++) {
        const px = pts[i][0], pz = pts[i][1];
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (pz < minZ) minZ = pz;
        if (pz > maxZ) maxZ = pz;
      }
      r._bb = [minX, maxX, minZ, maxZ];
      const gx0 = Math.floor(minX / CELL), gx1 = Math.floor(maxX / CELL);
      const gz0 = Math.floor(minZ / CELL), gz1 = Math.floor(maxZ / CELL);
      for (let gx = gx0; gx <= gx1; gx++) {
        for (let gz = gz0; gz <= gz1; gz++) {
          const key = gx * 65536 + (gz + 32768);
          let arr = grid.get(key);
          if (!arr) {
            arr = [];
            grid.set(key, arr);
          }
          arr.push(r);
        }
      }
    }
    flObj._polyGrid = grid;
  }

  _findRoomOnFloorAt(flObj, x, z, skipRoom = null) {
    if (!flObj || !flObj.rooms) return null;
    this._ensureFloorPolyGrid(flObj);
    const key = Math.floor(x / 2.5) * 65536 + (Math.floor(z / 2.5) + 32768);
    const arr = flObj._polyGrid.get(key);
    if (!arr) return null;
    for (let i = 0; i < arr.length; i++) {
      const r = arr[i];
      if (r === skipRoom) continue;
      const bb = r._bb;
      if (x < bb[0] || x > bb[1] || z < bb[2] || z > bb[3]) continue;
      if (this.pointInPoly(x, z, r.polygon)) {
        if (r.holes && r.holes.some((h) => this.pointInPoly(x, z, h))) continue;
        return r;
      }
    }
    return null;
  }

  // Decomposes an unflagged (!edge.exterior) wall span into exposed courtyard/outer runs
  // versus genuine interior partition-cavity runs (recording exact cavity width to neighbor room).
  _extractExposedRuns(flObj, room, sx, sz, ex, ez, outNx, outNz) {
    const L = Math.hypot(ex - sx, ez - sz);
    if (L < 0.06) return [];
    const dx = (ex - sx) / L;
    const dz = (ez - sz) / L;
    const isAtriumFloor = flObj.id === '1' || flObj.id === '2';
    const steps = Math.max(1, Math.ceil(L / 0.12));
    const runs = [];
    let curExposed = null;
    let curStart = 0;
    let maxCav = 0;

    for (let k = 0; k < steps; k++) {
      const s0 = (k / steps) * L;
      const s1 = ((k + 1) / steps) * L;
      const sm = (s0 + s1) * 0.5;
      const px = sx + dx * sm;
      const pz = sz + dz * sm;

      let exposed = false;
      let hitDist = 0.36;

      if (!(isAtriumFloor && px > 139.35 && px < 155.15 && pz > -7.30 && pz < 1.92)) {
        let firstHit = 0;
        for (const d of [0.18, 0.52, 0.92, 1.35, 1.75, 2.20]) {
          if (this._findRoomOnFloorAt(flObj, px + outNx * d, pz + outNz * d, room)) {
            firstHit = d;
            break;
          }
        }
        if (firstHit === 0) {
          // Reject narrow interior doorway/alcove/shaft pockets pinched laterally within +-1.15m by rooms on BOTH sides
          const hasPlus =
            Boolean(this._findRoomOnFloorAt(flObj, px + outNx * 0.35 + dx * 0.52, pz + outNz * 0.35 + dz * 0.52)) ||
            Boolean(this._findRoomOnFloorAt(flObj, px + outNx * 0.45 + dx * 1.12, pz + outNz * 0.45 + dz * 1.12));
          const hasMinus =
            Boolean(this._findRoomOnFloorAt(flObj, px + outNx * 0.35 - dx * 0.52, pz + outNz * 0.35 - dz * 0.52)) ||
            Boolean(this._findRoomOnFloorAt(flObj, px + outNx * 0.45 - dx * 1.12, pz + outNz * 0.45 - dz * 1.12));
          if (!(hasPlus && hasMinus)) exposed = true;
        } else {
          hitDist = firstHit;
        }
      }

      if (curExposed === null) {
        curExposed = exposed;
        curStart = s0;
        maxCav = hitDist;
      } else if (exposed !== curExposed) {
        if (s0 - curStart >= 0.08) {
          runs.push({
            x1: sx + dx * curStart,
            z1: sz + dz * curStart,
            x2: sx + dx * s0,
            z2: sz + dz * s0,
            exposed: curExposed,
            cavityDist: maxCav,
          });
        }
        curExposed = exposed;
        curStart = s0;
        maxCav = hitDist;
      } else if (hitDist > maxCav) {
        maxCav = hitDist;
      }
    }
    if (curExposed !== null && L - curStart >= 0.08) {
      runs.push({
        x1: sx + dx * curStart,
        z1: sz + dz * curStart,
        x2: ex,
        z2: ez,
        exposed: curExposed,
        cavityDist: maxCav,
      });
    }
    return runs;
  }

  // Canonically chains half-edge endpoints around the building hull and every courtyard hole
  // to seal all 2cm-185cm partition-wall cross-sections, re-entrant corners, and 3cm outer corner bevels!
  _chainFacadeSeamBridges(flObj, facadeSegs) {
    if (!facadeSegs || facadeSegs.length < 2) return [];
    const CELL = 2.0;
    const startGrid = new Map();
    for (let j = 0; j < facadeSegs.length; j++) {
      const s = facadeSegs[j];
      const key = Math.floor(s.sx / CELL) * 65536 + (Math.floor(s.sz / CELL) + 32768);
      let arr = startGrid.get(key);
      if (!arr) {
        arr = [];
        startGrid.set(key, arr);
      }
      arr.push(j);
    }

    const isAtriumFloor = flObj.id === '1' || flObj.id === '2';
    const cands = [];
    for (let i = 0; i < facadeSegs.length; i++) {
      const a = facadeSegs[i];
      const gx0 = Math.floor(a.ex / CELL);
      const gz0 = Math.floor(a.ez / CELL);
      for (let dgx = -1; dgx <= 1; dgx++) {
        for (let dgz = -1; dgz <= 1; dgz++) {
          const arr = startGrid.get((gx0 + dgx) * 65536 + (gz0 + dgz + 32768));
          if (!arr) continue;
          for (let k = 0; k < arr.length; k++) {
            const j = arr[k];
            if (i === j) continue;
            const b = facadeSegs[j];
            const rawDist = Math.hypot(b.sx - a.ex, b.sz - a.ez);
            if (rawDist > 1.85) continue;
            const ndot = a.outNx * b.outNx + a.outNz * b.outNz;
            if (ndot < -0.15) continue;

            let anx = a.outNx + b.outNx;
            let anz = a.outNz + b.outNz;
            const al = Math.hypot(anx, anz) || 1.0;
            anx /= al;
            anz /= al;

            if (rawDist >= 0.025) {
              const bmx = (a.ex + b.sx) * 0.5;
              const bmz = (a.ez + b.sz) * 0.5;
              if (isAtriumFloor && bmx > 139.35 && bmx < 155.15 && bmz > -7.30 && bmz < 1.92) continue;
              if (this._findRoomOnFloorAt(flObj, bmx, bmz)) continue;
              if (this._findRoomOnFloorAt(flObj, bmx + anx * 0.24, bmz + anz * 0.24)) continue;
              if (rawDist > 0.45) {
                if (this._findRoomOnFloorAt(flObj, a.ex + (b.sx - a.ex) * 0.25, a.ez + (b.sz - a.ez) * 0.25)) continue;
                if (this._findRoomOnFloorAt(flObj, a.ex + (b.sx - a.ex) * 0.75, a.ez + (b.sz - a.ez) * 0.75)) continue;
                if (this._findRoomOnFloorAt(flObj, bmx + anx * 0.65, bmz + anz * 0.65)) continue;
              }
            }

            const score =
              rawDist +
              (1.0 - Math.max(0, ndot)) * 0.22 -
              (a.isExt && b.isExt && rawDist > 0.02 ? 0.18 : 0.0);
            cands.push({ score, rawDist, i, j, anx, anz });
          }
        }
      }
    }

    cands.sort((u, v) => u.score - v.score);
    const usedE = new Uint8Array(facadeSegs.length);
    const usedS = new Uint8Array(facadeSegs.length);
    const out = [];

    for (let c = 0; c < cands.length; c++) {
      const { rawDist, i, j, anx, anz } = cands[c];
      if (usedE[i] || usedS[j]) continue;
      usedE[i] = 1;
      usedS[j] = 1;

      const a = facadeSegs[i];
      const b = facadeSegs[j];
      const ox1 = a.ex + a.outNx * 0.03;
      const oz1 = a.ez + a.outNz * 0.03;
      const ox2 = b.sx + b.outNx * 0.03;
      const oz2 = b.sz + b.outNz * 0.03;
      const doX = ox2 - ox1;
      const doZ = oz2 - oz1;
      const oLen = Math.hypot(doX, doZ);
      if (oLen < 0.008) continue;

      // Skip concave corner overlaps where offset planes already intersect cleanly
      const fwdAdvance = doZ * anx - doX * anz;
      if (rawDist < 0.03 && fwdAdvance <= 0.004) continue;

      let nx = doZ / oLen;
      let nz = -doX / oLen;
      if (nx * anx + nz * anz < 0) {
        nx = -nx;
        nz = -nz;
      }
      const omx = (ox1 + ox2) * 0.5;
      const omz = (oz1 + oz2) * 0.5;
      // Never bridge directly across an interior room wall or inside a room polygon!
      if (this._findRoomOnFloorAt(flObj, omx + nx * 0.08, omz + nz * 0.08)) continue;
      // Keep seam bridge >= 30mm proud of any backing room wall so collinear corners never sit coplanar at 0.0mm
      const pushOut = this._findRoomOnFloorAt(flObj, omx - nx * 0.02, omz - nz * 0.02) ? 0.032 : 0.0;
      out.push({
        a,
        b,
        rawDist,
        ox1: ox1 + nx * pushOut,
        oz1: oz1 + nz * pushOut,
        ox2: ox2 + nx * pushOut,
        oz2: oz2 + nz * pushOut,
        nx,
        nz,
      });
    }
    return out;
  }

  _hasLowerStoryAt(fIdx, x, z) {
    const order = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];
    for (let k = 0; k < fIdx; k++) {
      if (this.findRoomAt(order[k], x, z)) return true;
    }
    return false;
  }

  _hasNextUpperStoryAt(fIdx, x, z) {
    const order = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];
    if (fIdx + 1 >= order.length) return false;
    if (this.findRoomAt(order[fIdx + 1], x, z)) return true;
    // Level B.5 is a partial mezzanine over B41..B46; the rest of Level B sits directly beneath Level A!
    if (order[fIdx] === 'B') return Boolean(this.findRoomAt('A', x, z));
    return false;
  }

  _isParapetBlockedByUpperStory(fIdx, x, z, sdx, sdz, outNx, outNz) {
    const order = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];
    if (fIdx + 1 >= order.length) return false;
    const upperCandidates = order[fIdx] === 'B' ? ['B.5', 'A'] : [order[fIdx + 1]];
    for (const upId of upperCandidates) {
      // 1. Direct overlap, flush upper exterior wall, or masonry-thickness offset (< 1.25m outward / 0.65m inward)
      for (const d of [-0.65, -0.36, -0.12, 0.0, 0.22, 0.52, 0.88, 1.25]) {
        if (this.findRoomAt(upId, x + outNx * d, z + outNz * d)) return true;
      }
      for (const s of [-0.32, 0.32]) {
        if (this.findRoomAt(upId, x + sdx * s, z + sdz * s)) return true;
      }
      // 2. Sandwiched inside an interior wall cavity, monumental archway threshold, or column shaft on upId
      const dirs = [[1, 0], [0, 1], [0.7071, 0.7071], [0.7071, -0.7071]];
      for (const [ux, uz] of dirs) {
        let pos = false;
        let neg = false;
        for (const r of [0.45, 0.90, 1.35, 1.85]) {
          if (!pos && this.findRoomAt(upId, x + ux * r, z + uz * r)) pos = true;
          if (!neg && this.findRoomAt(upId, x - ux * r, z - uz * r)) neg = true;
          if (pos && neg) return true;
        }
      }
    }
    return false;
  }

  _hasTallRoomBelowAt(fIdx, x, z) {
    const order = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];
    if (fIdx <= 0) return false;
    const rb = this.findRoomAt(order[fIdx - 1], x, z);
    return Boolean(rb && (rb.is219Suite || rb.spaceType === 'auditorium'));
  }

  buildExteriorShell(floorId) {
    if (this.builtExteriorShells.has(floorId)) {
      return this.builtExteriorShells.get(floorId);
    }
    const flObj = this.world.floors.find((f) => f.id === floorId);
    if (!flObj || !flObj.rooms) return null;

    const order = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];
    const fIdx = order.indexOf(floorId);
    const baseY = flObj.baseY;

    const rootGroup = new THREE.Group();
    rootGroup.name = `ExteriorShell_${floorId}`;
    const mainGroup = new THREE.Group();
    const rotunda319Group = new THREE.Group();
    const suite219IntGroup = new THREE.Group();
    const lunette259Group = new THREE.Group();
    const atriumGroup = new THREE.Group();
    rootGroup.add(mainGroup, rotunda319Group, suite219IntGroup, lunette259Group, atriumGroup);

    const mainBuckets = {};
    const rotBuckets = {};
    const s219IntBuckets = {};
    const lun259Buckets = {};
    const atrBuckets = {};
    const pushBucket = (bMap, matKey, geo) => {
      if (!geo) return;
      if (!bMap[matKey]) bMap[matKey] = [];
      bMap[matKey].push(geo);
    };

    const shellFacadeSegs = [];
    const pushShellFacadeSeg = (ax1, az1, ax2, az2, outNx, outNz, shellH, isExt, bMap) => {
      const cdx = ax2 - ax1;
      const cdz = az2 - az1;
      if (Math.hypot(cdx, cdz) < 0.04) return;
      if (cdz * outNx - cdx * outNz < 0) {
        shellFacadeSegs.push({ sx: ax2, sz: az2, ex: ax1, ez: az1, outNx, outNz, topH: shellH, isExt, bMap });
      } else {
        shellFacadeSegs.push({ sx: ax1, sz: az1, ex: ax2, ez: az2, outNx, outNz, topH: shellH, isExt, bMap });
      }
    };

    const emitShellCorniceParapetAndPlinth = (edgeBuckets, ax1, az1, ax2, az2, outNx, outNz, shellH, skipParapet = false) => {
      const sLen = Math.hypot(ax2 - ax1, az2 - az1);
      if (sLen < 0.03) return;
      const sdx = (ax2 - ax1) / sLen;
      const sdz = (az2 - az1) / sLen;
      const sAngleY = Math.atan2(-sdz, sdx);
      const y0 = baseY + this.getSlopeY(ax1);
      const y1 = baseY + this.getSlopeY(ax2);
      const midY0 = (y0 + y1) * 0.5;
      const sMidX = (ax1 + ax2) * 0.5;
      const sMidZ = (az1 + az2) * 0.5;
      const ox1 = ax1 + outNx * 0.03, oz1 = az1 + outNz * 0.03;
      const ox2 = ax2 + outNx * 0.03, oz2 = az2 + outNz * 0.03;

      // 1. Continuous sloped limestone story cornice along top of story
      const cx1 = ax1 + outNx * 0.15, cz1 = az1 + outNz * 0.15;
      const cx2 = ax2 + outNx * 0.15, cz2 = az2 + outNz * 0.15;
      const cTop0 = y0 + shellH - 0.008;
      const cTop1 = y1 + shellH - 0.008;
      pushBucket(
        edgeBuckets,
        'corniceStone',
        makeSlopedQuad(cx1, cz1, cTop0 - 0.18, cTop0, cx2, cz2, cTop1 - 0.18, cTop1, outNx, outNz, 0.32, 0.32)
      );
      const gCap = new THREE.BufferGeometry();
      const pCap = new Float32Array([ox1, cTop0, oz1, ox2, cTop1, oz2, cx2, cTop1, cz2, cx1, cTop0, cz1]);
      const nCap = new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]);
      const uvCap = new Float32Array([0, 0, sLen * 0.3, 0, sLen * 0.3, 0.12, 0, 0.12]);
      const dotC = (-sdz) * outNx + sdx * outNz;
      gCap.setAttribute('position', new THREE.BufferAttribute(pCap, 3));
      gCap.setAttribute('normal', new THREE.BufferAttribute(nCap, 3));
      gCap.setAttribute('uv', new THREE.BufferAttribute(uvCap, 2));
      gCap.setIndex(dotC < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
      pushBucket(edgeBuckets, 'corniceStone', gCap);

      // 2. Stepped terrace roof parapet coping ONLY on exposed sub-spans where no upper story covers this roof edge!
      if (!skipParapet && sLen >= 0.12) {
        const pSteps = fIdx + 1 >= order.length ? 1 : Math.max(1, Math.ceil(sLen / 0.35));
        let runStart = -1;
        const emitParapetSpan = (u0, u1) => {
          const subLen = (u1 - u0) * sLen;
          if (subLen < 0.12) return;
          const sax1 = ax1 + (ax2 - ax1) * u0, saz1 = az1 + (az2 - az1) * u0;
          const sax2 = ax1 + (ax2 - ax1) * u1, saz2 = az1 + (az2 - az1) * u1;
          const sy0 = baseY + this.getSlopeY(sax1);
          const sy1 = baseY + this.getSlopeY(sax2);
          const px1 = sax1 + outNx * 0.12, pz1 = saz1 + outNz * 0.12;
          const px2 = sax2 + outNx * 0.12, pz2 = saz2 + outNz * 0.12;
          const ix1 = sax1 - outNx * 0.10, iz1 = saz1 - outNz * 0.10;
          const ix2 = sax2 - outNx * 0.10, iz2 = saz2 - outNz * 0.10;
          const pBot0 = sy0 + shellH - 0.01, pTop0 = sy0 + shellH + 0.20;
          const pBot1 = sy1 + shellH - 0.01, pTop1 = sy1 + shellH + 0.20;
          pushBucket(edgeBuckets, 'corniceStone', makeSlopedQuad(px1, pz1, pBot0, pTop0, px2, pz2, pBot1, pTop1, outNx, outNz, 0.32, 0.32));
          pushBucket(edgeBuckets, 'corniceStone', makeSlopedQuad(ix1, iz1, pBot0, pTop0, ix2, iz2, pBot1, pTop1, -outNx, -outNz, 0.32, 0.32));
          const gPCap = new THREE.BufferGeometry();
          const pPC = new Float32Array([ix1, pTop0, iz1, ix2, pTop1, iz2, px2, pTop1, pz2, px1, pTop0, pz1]);
          const nPC = new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]);
          const uvPC = new Float32Array([0, 0, subLen * 0.3, 0, subLen * 0.3, 0.2, 0, 0.2]);
          gPCap.setAttribute('position', new THREE.BufferAttribute(pPC, 3));
          gPCap.setAttribute('normal', new THREE.BufferAttribute(nPC, 3));
          gPCap.setAttribute('uv', new THREE.BufferAttribute(uvPC, 2));
          gPCap.setIndex(dotC < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
          pushBucket(edgeBuckets, 'corniceStone', gPCap);
        };
        for (let k = 0; k < pSteps; k++) {
          const u0 = k / pSteps;
          const um = (k + 0.5) / pSteps;
          const u1 = (k + 1) / pSteps;
          const x0 = ax1 + (ax2 - ax1) * u0, z0 = az1 + (az2 - az1) * u0;
          const x1s = ax1 + (ax2 - ax1) * u1, z1s = az1 + (az2 - az1) * u1;
          const upId = fIdx + 1 < order.length ? order[fIdx + 1] : null;
          const blocked =
            upId != null && (
              this._isParapetBlockedByUpperStory(fIdx, ax1 + (ax2 - ax1) * um, az1 + (az2 - az1) * um, sdx, sdz, outNx, outNz) ||
              this._isParapetBlockedByUpperStory(fIdx, x0, z0, sdx, sdz, outNx, outNz) ||
              this._isParapetBlockedByUpperStory(fIdx, x1s, z1s, sdx, sdz, outNx, outNz) ||
              Boolean(this.findRoomAt(upId, x0 + outNx * 0.14, z0 + outNz * 0.14)) ||
              Boolean(this.findRoomAt(upId, x0 - outNx * 0.12, z0 - outNz * 0.12)) ||
              Boolean(this.findRoomAt(upId, x1s + outNx * 0.14, z1s + outNz * 0.14)) ||
              Boolean(this.findRoomAt(upId, x1s - outNx * 0.12, z1s - outNz * 0.12))
            );
          if (!blocked) {
            if (runStart < 0) runStart = k;
          } else if (runStart >= 0) {
            emitParapetSpan(runStart / pSteps, k / pSteps);
            runStart = -1;
          }
        }
        if (runStart >= 0) {
          emitParapetSpan(runStart / pSteps, 1.0);
        }
      }

      // 3. Lowest-story battered rusticated stone foundation & riveted orbital station cradle!
      if (sLen >= 0.12 && !this._hasLowerStoryAt(fIdx, sMidX - outNx * 0.45, sMidZ - outNz * 0.45)) {
        const fndH = 1.25;
        const bx1 = ax1 + outNx * 0.38, bz1 = az1 + outNz * 0.38;
        const bx2 = ax2 + outNx * 0.38, bz2 = az2 + outNz * 0.38;
        const gPlinth = new THREE.BufferGeometry();
        const pPl = new Float32Array([
          bx1, y0 - fndH, bz1,
          bx2, y1 - fndH, bz2,
          ox2, y1, oz2,
          ox1, y0, oz1,
        ]);
        const nPl = new Float32Array([outNx, 0.26, outNz, outNx, 0.26, outNz, outNx, 0.26, outNz, outNx, 0.26, outNz]);
        const uvPl = new Float32Array([0, 0, sLen * 0.28, 0, sLen * 0.28, 0.4, 0, 0.4]);
        gPlinth.setAttribute('position', new THREE.BufferAttribute(pPl, 3));
        gPlinth.setAttribute('normal', new THREE.BufferAttribute(nPl, 3));
        gPlinth.setAttribute('uv', new THREE.BufferAttribute(uvPl, 2));
        gPlinth.setIndex(dotC < 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]);
        pushBucket(edgeBuckets, 'hullPlinthDouble', gPlinth);

        pushBucket(
          edgeBuckets,
          'radiatorIron',
          makeOrientedBox(sMidX + outNx * 0.285, midY0 - fndH - 0.11, sMidZ + outNz * 0.285, sLen + 0.14, 0.22, 0.45, sAngleY)
        );
        pushBucket(
          edgeBuckets,
          'brassTrim',
          makeOrientedBox(sMidX + outNx * 0.57, midY0 - fndH - 0.08, sMidZ + outNz * 0.57, sLen + 0.16, 0.08, 0.08, sAngleY)
        );
      }
    };

    const emitHorizontalCavityStrip = (edgeBuckets, ax1, az1, ax2, az2, extNx, extNz, extDepth, shellH, includeSoffit, roofBiasY = -0.075) => {
      const sLen = Math.hypot(ax2 - ax1, az2 - az1);
      if (sLen < 0.03) return;
      const y1R = baseY + this.getSlopeY(ax1) + shellH + roofBiasY;
      const y2R = baseY + this.getSlopeY(ax2) + shellH + roofBiasY;
      const dxB = ax2 - ax1, dzB = az2 - az1;
      const crossY = dzB * extNx - dxB * extNz;

      const gBr = new THREE.BufferGeometry();
      const pBr = new Float32Array([
        ax1 - extNx * 0.05, y1R, az1 - extNz * 0.05,
        ax2 - extNx * 0.05, y2R, az2 - extNz * 0.05,
        ax2 + extNx * extDepth, y2R, az2 + extNz * extDepth,
        ax1 + extNx * extDepth, y1R, az1 + extNz * extDepth,
      ]);
      const nBr = new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]);
      const uvBr = new Float32Array([0, 0, sLen * 0.28, 0, sLen * 0.28, extDepth * 0.28, 0, extDepth * 0.28]);
      gBr.setAttribute('position', new THREE.BufferAttribute(pBr, 3));
      gBr.setAttribute('normal', new THREE.BufferAttribute(nBr, 3));
      gBr.setAttribute('uv', new THREE.BufferAttribute(uvBr, 2));
      gBr.setIndex(crossY >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
      pushBucket(edgeBuckets, 'exteriorRoofTile', gBr);

      if (includeSoffit) {
        const y1S = baseY + this.getSlopeY(ax1) - 0.062;
        const y2S = baseY + this.getSlopeY(ax2) - 0.062;
        const gSf = new THREE.BufferGeometry();
        const pSf = new Float32Array([
          ax1 - extNx * 0.05, y1S, az1 - extNz * 0.05,
          ax2 - extNx * 0.05, y2S, az2 - extNz * 0.05,
          ax2 + extNx * extDepth, y2S, az2 + extNz * extDepth,
          ax1 + extNx * extDepth, y1S, az1 + extNz * extDepth,
        ]);
        const nSf = new Float32Array([0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0]);
        gSf.setAttribute('position', new THREE.BufferAttribute(pSf, 3));
        gSf.setAttribute('normal', new THREE.BufferAttribute(nSf, 3));
        gSf.setAttribute('uv', new THREE.BufferAttribute(uvBr, 2));
        gSf.setIndex(crossY >= 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]);
        pushBucket(edgeBuckets, 'hullFoundationStone', gSf);
      }
    };

    for (const room of flObj.rooms) {
      const pts = room.polygon;
      if (!pts || pts.length < 3) continue;

      const isRot319 =
        floorId === '3' &&
        room.center &&
        room.center[0] >= -126.6 &&
        room.center[0] <= -106.4 &&
        room.center[1] >= -12.6 &&
        room.center[1] <= 7.4;

      const targetBuckets = isRot319 ? rotBuckets : mainBuckets;
      const intSlabBuckets =
        floorId === '2' && room.is219Suite
          ? s219IntBuckets
          : (floorId === '2' && (room.id === '259' || room.id === '260') ? lun259Buckets : targetBuckets);
      const rcX = room.center ? room.center[0] : pts[0][0];
      const rcZ = room.center ? room.center[1] : pts[0][1];
      const spansDoubleSub =
        floorId === 'B' && !this.findRoomAt('B.5', rcX, rcZ) && Boolean(this.findRoomAt('A', rcX, rcZ));
      // Keep Floor 2's exterior shell single-story (4.39m) even for is219Suite: when activeFloorId === '2',
      // ExteriorShell_2 is hidden and buildFloor('2') renders the 7.6m interior rotunda; on all other floors
      // (especially Floor 3!), ExteriorShell_3 / active Floor 3 owns y = 8.8..13.2m so 219's brick never covers 319's windows!
      const shellH = spansDoubleSub ? 8.79 : 4.39;
      const innerH = 4.20;
      const isWindowlessShellRoom = room.spaceType === 'elevator' || room.spaceType === 'restroom';
      const hasShellWindows = !isWindowlessShellRoom && (room.edges || []).some((e) => e.exterior && e.len >= 1.45);
      const baseWallMat = this._pickWallMat(room, false);
      const extWallMat = this._pickWallMat(room, true);

      // 1. Stepped Terracotta Roof Cap, Underside Stone Soffit & Windowed Room Interior Slab/Ceiling
      const shape = new THREE.Shape();
      shape.moveTo(pts[0][0], -pts[0][1]);
      for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], -pts[i][1]);
      shape.closePath();
      if (room.holes) {
        for (const hPts of room.holes) {
          if (!hPts || hPts.length < 3) continue;
          const hp = new THREE.Path();
          hp.moveTo(hPts[0][0], -hPts[0][1]);
          for (let i = 1; i < hPts.length; i++) hp.lineTo(hPts[i][0], -hPts[i][1]);
          hp.closePath();
          shape.holes.push(hp);
        }
      }

      const isPorterWestShaft =
        (floorId === '2' && room.id === '279') ||
        (floorId === '1' && room.id === '175') ||
        (floorId === 'A' && room.id === 'A49');

      // Offset shell roof cap well below upper-story floor & soffit slabs so stacked courtyards never Z-fight!
      // Skip roof caps on the open Porter West hoistway shaft (279, 175, A49) so looking down from Floor 3 (380)
      // sees straight down the lit 3-story shaft to wherever the elevator cab is parked!
      if (!isPorterWestShaft) {
        const roofBias = room.spaceType === 'stairway' ? -0.098 : (room.spaceType === 'corridor' ? -0.080 : -0.072);
        const roofGeo = new THREE.ShapeGeometry(shape);
        roofGeo.rotateX(-Math.PI / 2);
        const rPos = roofGeo.attributes.position;
        const rUv = roofGeo.attributes.uv;
        for (let i = 0; i < rPos.count; i++) {
          const vx = rPos.getX(i);
          const vz = rPos.getZ(i);
          rPos.setY(i, baseY + this.getSlopeY(vx) + shellH + roofBias);
          rUv.setXY(i, vx * 0.28, vz * 0.28);
        }
        roofGeo.computeVertexNormals();

        if (floorId === '1' || floorId === '2') {
          const atrCutX0 = floorId === '1' ? 135.33 : 139.50;
          const { inside: atrRoof, outside: mainRoof } = splitGeoByXZBox(roofGeo, atrCutX0, 155.10, -5.75, 1.82);
          if (mainRoof) {
            if (floorId === '2' && room.is219Suite) {
              const { outside: wellRoof } = splitGeoByXZBox(mainRoof, ORB_WELL_X0, ORB_WELL_X1, ORB_WELL_Z0, ORB_WELL_Z1);
              if (wellRoof) pushBucket(targetBuckets, 'exteriorRoofTile', wellRoof);
            } else {
              pushBucket(targetBuckets, 'exteriorRoofTile', mainRoof);
            }
          }
          if (atrRoof && floorId === '2') pushBucket(atrBuckets, 'exteriorRoofTile', atrRoof);
        } else if (floorId === '3') {
          // Clip flat roof cap away from the Dietrich East Pavilion pitched green-copper pediment gable!
          const { outside: mainRoof3 } = splitGeoByXZBox(roofGeo, 152.30, 160.20, -12.00, 8.55);
          if (mainRoof3) pushBucket(targetBuckets, 'exteriorRoofTile', mainRoof3);
        } else {
          pushBucket(targetBuckets, 'exteriorRoofTile', roofGeo);
        }
      }

      const cX = room.center ? room.center[0] : pts[0][0];
      const cZ = room.center ? room.center[1] : pts[0][1];

      // Real interior floor, ceiling & silhouette furnishings inside every windowed perimeter room on other stories!
      if (hasShellWindows) {
        const isSuiteGalleryShell = Boolean(room.is219Suite || room.id === '319');
        const isLunetteSuiteShell = floorId === '2' && (room.id === '259' || room.id === '260');
        const isStairShell = room.spaceType === 'stairway';
        const inFloorBias = isStairShell
          ? 0.032
          : (isLunetteSuiteShell
              ? 0.023
              : (isSuiteGalleryShell ? 0.020 : (room.spaceType === 'corridor' ? 0.016 : (room.spaceType === 'lab' || room.spaceType === 'mechanical' || room.spaceType === 'utility' ? 0.011 : 0.007))));
        const inFloorGeo = new THREE.ShapeGeometry(shape);
        inFloorGeo.rotateX(-Math.PI / 2);
        const ifPos = inFloorGeo.attributes.position;
        const ifUv = inFloorGeo.attributes.uv;
        for (let i = 0; i < ifPos.count; i++) {
          const vx = ifPos.getX(i);
          const vz = ifPos.getZ(i);
          ifPos.setY(i, baseY + this.getSlopeY(vx) + inFloorBias);
          ifUv.setXY(i, vx * 0.34, vz * 0.34);
        }
        inFloorGeo.computeVertexNormals();
        if (floorId === '1' || floorId === '2') {
          const atrCutX0 = floorId === '1' ? 135.33 : 139.50;
          const { outside: keptInFloor } = splitGeoByXZBox(inFloorGeo, atrCutX0, 155.10, -5.75, 1.82);
          if (keptInFloor) pushBucket(intSlabBuckets, this._pickFloorMat(room), keptInFloor);
        } else if (floorId === '3' && room.id === '319') {
          const { outside: kept319Floor } = splitGeoByXZBox(inFloorGeo, ORB_WELL_X0, ORB_WELL_X1, ORB_WELL_Z0, ORB_WELL_Z1);
          if (kept319Floor) pushBucket(intSlabBuckets, this._pickFloorMat(room), kept319Floor);
        } else {
          pushBucket(intSlabBuckets, this._pickFloorMat(room), inFloorGeo);
        }

        const inCeilGeo = new THREE.ShapeGeometry(shape);
        inCeilGeo.rotateX(Math.PI / 2);
        const icPos = inCeilGeo.attributes.position;
        const icUv = inCeilGeo.attributes.uv;
        for (let i = 0; i < icPos.count; i++) {
          const vx = icPos.getX(i);
          const vz = -icPos.getZ(i);
          icPos.setZ(i, vz);
          icPos.setY(
            i,
            baseY +
              this.getSlopeY(vx) +
              innerH -
              0.034 -
              (isStairShell ? 0.024 : (isLunetteSuiteShell ? 0.016 : (isSuiteGalleryShell ? 0.010 : (room.spaceType === 'corridor' ? 0.006 : 0.0))))
          );
          icUv.setXY(i, vx * 0.32, vz * 0.32);
        }
        const icIdx = inCeilGeo.index.array;
        for (let i = 0; i < icIdx.length; i += 3) {
          const tmp = icIdx[i + 1];
          icIdx[i + 1] = icIdx[i + 2];
          icIdx[i + 2] = tmp;
        }
        inCeilGeo.computeVertexNormals();
        if (floorId === '1' || floorId === '2') {
          const atrCutX0 = floorId === '1' ? 135.33 : 139.50;
          const { outside: keptInCeil } = splitGeoByXZBox(inCeilGeo, atrCutX0, 155.10, -5.75, 1.82);
          if (keptInCeil) {
            if (floorId === '2' && room.is219Suite) {
              const { outside: wellCeil } = splitGeoByXZBox(keptInCeil, ORB_WELL_X0, ORB_WELL_X1, ORB_WELL_Z0, ORB_WELL_Z1);
              if (wellCeil) pushBucket(intSlabBuckets, this._pickCeilingMat(room), wellCeil);
            } else {
              pushBucket(intSlabBuckets, this._pickCeilingMat(room), keptInCeil);
            }
          }
        } else {
          pushBucket(intSlabBuckets, this._pickCeilingMat(room), inCeilGeo);
        }

        // Lightweight merged interior desk + warm banker's lamp / classroom slate visible through courtyard windows!
        if (
          room.areaSqFt >= 115 &&
          room.id !== '161F' &&
          room.spaceType !== 'corridor' &&
          room.spaceType !== 'stairway' &&
          room.spaceType !== 'restroom' &&
          !room.is219Suite &&
          this.pointInPoly(cX, cZ, pts) &&
          !(room.holes && room.holes.some((h) => this.pointInPoly(cX, cZ, h)))
        ) {
          let minWallD = Infinity;
          for (const ed of (room.edges || [])) {
            const edx = ed.x2 - ed.x1, edz = ed.z2 - ed.z1;
            const l2 = edx * edx + edz * edz || 1e-9;
            const proj = Math.max(0, Math.min(1, ((cX - ed.x1) * edx + (cZ - ed.z1) * edz) / l2));
            const wd = Math.hypot(cX - (ed.x1 + edx * proj), cZ - (ed.z1 + edz * proj));
            if (wd < minWallD) minWallD = wd;
          }
          if (minWallD >= 0.92) {
            const fyC = baseY + this.getSlopeY(cX);
            const deskYaw = ((Math.abs(Math.round(cX * 7 + cZ * 13)) % 4) * Math.PI) * 0.5;
            pushBucket(targetBuckets, 'woodTrim', makeOrientedBox(cX, fyC + 0.39, cZ, 1.26, 0.76, 0.66, deskYaw));
            pushBucket(targetBuckets, 'brassTrim', makeOrientedBox(cX + 0.32, fyC + 0.90, cZ - 0.10, 0.04, 0.26, 0.04, deskYaw));
            const lBulb = new THREE.SphereGeometry(0.085, 8, 6);
            lBulb.translate(cX + 0.32, fyC + 1.04, cZ - 0.10);
            pushBucket(targetBuckets, 'milkGlassGlobe', lBulb);
            if (room.spaceType === 'classroom' && minWallD >= 1.85) {
              pushBucket(targetBuckets, 'woodTrim', makeOrientedBox(cX - 0.85, fyC + 1.38, cZ, 0.06, 1.15, 1.55, deskYaw));
              pushBucket(targetBuckets, 'slateWall', makeOrientedBox(cX - 0.80, fyC + 1.52, cZ, 0.03, 0.82, 1.42, deskYaw));
            }
          }
        }
      }

      const allowRoomSoffit = !isRot319 && !(isPorterWestShaft && floorId !== 'A') && !this._hasTallRoomBelowAt(fIdx, cX, cZ);
      if (allowRoomSoffit) {
        const sofGeo = new THREE.ShapeGeometry(shape);
        sofGeo.rotateX(Math.PI / 2);
        const sPos = sofGeo.attributes.position;
        const sUv = sofGeo.attributes.uv;
        const nArrS = new Float32Array(sPos.count * 3);
        for (let i = 0; i < sPos.count; i++) {
          const vx = sPos.getX(i);
          const vz = -sPos.getZ(i);
          sPos.setZ(i, vz);
          sPos.setY(i, baseY + this.getSlopeY(vx) - (room.spaceType === 'stairway' ? 0.082 : 0.062));
          sUv.setXY(i, vx * 0.25, vz * 0.25);
          nArrS[i * 3 + 1] = -1;
        }
        sofGeo.setAttribute('normal', new THREE.BufferAttribute(nArrS, 3));
        // Flip triangle winding after Z negation so underside soffit normal & winding face strictly downward (-Y)!
        const sIdx = sofGeo.index.array;
        for (let i = 0; i < sIdx.length; i += 3) {
          const tmp = sIdx[i + 1];
          sIdx[i + 1] = sIdx[i + 2];
          sIdx[i + 2] = tmp;
        }
        if (floorId === '2') {
          const { outside: mainSof } = splitGeoByXZBox(sofGeo, 139.50, 155.10, -5.75, 1.82);
          if (mainSof) pushBucket(targetBuckets, 'hullFoundationStone', mainSof);
        } else {
          pushBucket(targetBuckets, 'hullFoundationStone', sofGeo);
        }
      }

      // 2. Outward-Facing Hornbostel Brick & Limestone Facades, Transparent Windows & Windowed Room Interiors
      const roomEdges = room.edges || [];
      for (let ei = 0; ei < roomEdges.length; ei++) {
        const edge = roomEdges[ei];
        const nextEdge = roomEdges[(ei + 1) % roomEdges.length];
        if (hasShellWindows && nextEdge) {
          const gapDx = nextEdge.x1 - edge.x2;
          const gapDz = nextEdge.z1 - edge.z2;
          const gapLen = Math.hypot(gapDx, gapDz);
          if (gapLen > 0.004 && gapLen < 0.50) {
            let gInx = -gapDz / gapLen;
            let gInz = gapDx / gapLen;
            const gmx = (edge.x2 + nextEdge.x1) * 0.5;
            const gmz = (edge.z2 + nextEdge.z1) * 0.5;
            if (
              !this.pointInPoly(gmx + gInx * 0.02, gmz + gInz * 0.02, pts) &&
              this.pointInPoly(gmx - gInx * 0.02, gmz - gInz * 0.02, pts)
            ) {
              gInx = -gInx;
              gInz = -gInz;
            }
            const gy1 = baseY + this.getSlopeY(edge.x2);
            const gy2 = baseY + this.getSlopeY(nextEdge.x1);
            pushBucket(
              targetBuckets,
              (edge.exterior || nextEdge.exterior) ? extWallMat : baseWallMat,
              makeSlopedQuad(edge.x2, edge.z2, gy1, gy1 + innerH, nextEdge.x1, nextEdge.z1, gy2, gy2 + innerH, gInx, gInz, 0.26, 1.0 / innerH)
            );
          }
        }

        if (edge.len < 0.004) continue;
        const { x1, z1, x2, z2, len } = edge;
        const eMidX = (x1 + x2) * 0.5;
        const eMidZ = (z1 + z2) * 0.5;

        // Guarantee outward-pointing normal (away from room.polygon)
        let outNx = edge.nx;
        let outNz = edge.nz;
        if (
          this.pointInPoly(eMidX + outNx * 0.06, eMidZ + outNz * 0.06, pts) &&
          !this.pointInPoly(eMidX - outNx * 0.06, eMidZ - outNz * 0.06, pts)
        ) {
          outNx = -outNx;
          outNz = -outNz;
        }
        const inx = -outNx;
        const inz = -outNz;
        const dx = (x2 - x1) / len;
        const dz = (z2 - z1) / len;
        const angleY = Math.atan2(-dz, dx);
        const yAt = (t) => baseY + this.getSlopeY(x1 + (x2 - x1) * t);

        if (!edge.exterior) {
          const atrWallX0 = floorId === '1' ? 135.25 : 139.4;
          const insideAtriumBox = (floorId === '1' || floorId === '2') && eMidX > atrWallX0 && eMidX < 155.15 && eMidZ > -5.8 && eMidZ < 1.85;
          const isLunetteWall2 =
            floorId === '2' &&
            ((room.id === '259' && Math.abs(eMidZ + 7.22) < 0.25 && eMidX > 139.4 && eMidX < 152.0) ||
             (room.id === '260' && Math.abs(eMidZ - 1.83) < 0.25 && eMidX > 139.0 && eMidX < 152.5));
          const intWallBuckets =
            floorId === '2' && room.is219Suite ? s219IntBuckets : (isLunetteWall2 ? lun259Buckets : targetBuckets);

          // Build inward-facing room walls + framed interior doors & recessed hallway depth for windowed rooms!
          if (hasShellWindows && !insideAtriumBox && len >= 0.03) {
            const neighborRoom = edge.neighbor != null ? flObj.rooms[edge.neighbor] : null;
            if (room.is219Suite && neighborRoom && neighborRoom.is219Suite) {
              pushBucket(
                intWallBuckets,
                'suite219Wall',
                makeSlopedQuad(x1, z1, yAt(0) + 3.55, yAt(0) + innerH, x2, z2, yAt(1) + 3.55, yAt(1) + innerH, inx, inz, 0.25, 0.25)
              );
            } else {
              const rawOps = [];
              for (const op of (edge.openings || [])) {
                const isSm = op.kind === 'seamless';
                const capF = isSm ? 0.50 : (op.kind === 'open_wall' ? 0.49 : 0.46);
                const halfW = Math.min(op.width * 0.5, len * capF);
                const pad0 = isSm ? 0.0 : 0.04;
                const s0 = Math.max(pad0, op.t * len - halfW);
                const s1 = Math.min(len - pad0, op.t * len + halfW);
                if (s1 - s0 >= 0.62) rawOps.push({ s0, s1, kind: op.kind });
              }
              rawOps.sort((a, b) => a.s0 - b.s0);
              const mOps = [];
              for (const it of rawOps) {
                if (mOps.length > 0 && it.s0 <= mOps[mOps.length - 1].s1 + 0.12) {
                  mOps[mOps.length - 1].s1 = Math.max(mOps[mOps.length - 1].s1, it.s1);
                } else {
                  mOps.push({ ...it });
                }
              }

              let curS = 0;
              const iSpans = [];
              for (const mo of mOps) {
                if (mo.s0 - curS > 0.005) iSpans.push({ s: curS, e: mo.s0, solid: true });
                iSpans.push({ s: mo.s0, e: mo.s1, solid: false, kind: mo.kind });
                curS = mo.s1;
              }
              if (len - curS > 0.005) iSpans.push({ s: curS, e: len, solid: true });

              let shellZeroBias = 0;
              if (neighborRoom) {
                for (const ne of (neighborRoom.edges || [])) {
                  if (ne.nx * edge.nx + ne.nz * edge.nz < -0.95) {
                    const perp = Math.abs((ne.x1 - x1) * edge.nx + (ne.z1 - z1) * edge.nz);
                    const ov0 = Math.min((ne.x1 - x1) * dx + (ne.z1 - z1) * dz, (ne.x2 - x1) * dx + (ne.z2 - z1) * dz);
                    const ov1 = Math.max((ne.x1 - x1) * dx + (ne.z1 - z1) * dz, (ne.x2 - x1) * dx + (ne.z2 - z1) * dz);
                    if (perp < 0.024 && Math.min(len, ov1) - Math.max(0, ov0) > 0.08) {
                      shellZeroBias = 0.011;
                      break;
                    }
                  }
                }
              }

              for (const sp of iSpans) {
                const ts = sp.s / len, te = sp.e / len;
                const sx = x1 + dx * sp.s, sz = z1 + dz * sp.s;
                const ex = x1 + dx * sp.e, ez = z1 + dz * sp.e;
                const wsx = sx + inx * shellZeroBias, wsz = sz + inz * shellZeroBias;
                const wex = ex + inx * shellZeroBias, wez = ez + inz * shellZeroBias;
                if (sp.solid) {
                  pushBucket(
                    intWallBuckets,
                    baseWallMat,
                    makeSlopedQuad(wsx, wsz, yAt(ts), yAt(ts) + innerH, wex, wez, yAt(te), yAt(te) + innerH, inx, inz, 0.26, 1.0 / innerH)
                  );
                } else if (sp.kind === 'seamless') {
                  continue;
                } else {
                  const isRestDoor = room.spaceType === 'restroom' || Boolean(neighborRoom && neighborRoom.spaceType === 'restroom');
                  const openH = isRestDoor
                    ? 2.58
                    : (sp.kind === 'open_wall' ? Math.max(3.62, innerH - 0.24) : (sp.kind === 'arch' ? 3.25 : 2.58));
                  const ow = sp.e - sp.s;
                  const mx = (sx + ex) * 0.5, mz = (sz + ez) * 0.5;
                  const my = baseY + this.getSlopeY(mx);

                  pushBucket(
                    targetBuckets,
                    baseWallMat,
                    makeSlopedQuad(wsx, wsz, yAt(ts) + openH, yAt(ts) + innerH, wex, wez, yAt(te) + openH, yAt(te) + innerH, inx, inz, 0.26, 1.0 / innerH, 0, openH / innerH)
                  );
                  const shJambH = Math.max(0.40, openH - 0.01);
                  pushBucket(targetBuckets, 'woodTrim', makeOrientedBox(mx + outNx * 0.09, my + openH + 0.04, mz + outNz * 0.09, ow + 0.14, 0.14, 0.22, angleY));
                  pushBucket(targetBuckets, 'woodTrim', makeOrientedBox(sx + outNx * 0.09, my - 0.02 + shJambH * 0.5, sz + outNz * 0.09, 0.10, shJambH, 0.22, angleY));
                  pushBucket(targetBuckets, 'woodTrim', makeOrientedBox(ex + outNx * 0.09, my - 0.02 + shJambH * 0.5, ez + outNz * 0.09, 0.10, shJambH, 0.22, angleY));

                  if (isRestDoor) {
                    pushBucket(targetBuckets, 'restroomDoorWood', makeOrientedBox(mx + outNx * 0.08, my + (openH - 0.06) * 0.5, mz + outNz * 0.08, ow - 0.08, openH - 0.06, 0.04, angleY));
                  } else {
                    if (sp.kind === 'door' && ow <= 2.40) {
                      pushBucket(
                        targetBuckets,
                        'slidingDoorGlass',
                        makeSlopedQuad(
                          sx + outNx * 0.07, sz + outNz * 0.07, yAt(ts) + 0.08, yAt(ts) + openH - 0.04,
                          ex + outNx * 0.07, ez + outNz * 0.07, yAt(te) + 0.08, yAt(te) + openH - 0.04,
                          inx, inz, 1, 1
                        )
                      );
                      pushBucket(targetBuckets, 'brassTrim', makeOrientedBox(mx + outNx * 0.07, my + openH * 0.5, mz + outNz * 0.07, 0.045, openH - 0.08, 0.05, angleY));
                      pushBucket(targetBuckets, 'brassTrim', makeOrientedBox(mx + outNx * 0.07, my + openH * 0.44, mz + outNz * 0.07, ow - 0.08, 0.04, 0.045, angleY));
                    }
                    // Watertight recessed corridor backdrop 0.52m behind the interior doorway (skip if open_wall into another windowed room!)
                    const nbHasWin = Boolean(neighborRoom && (neighborRoom.edges || []).some((ne) => ne.exterior && ne.len >= 0.9));
                    if (!(sp.kind === 'open_wall' && nbHasWin)) {
                      const recD = 0.52;
                      const backWallMat = neighborRoom ? this._pickWallMat(neighborRoom, false) : 'plasterWall';
                      pushBucket(
                        targetBuckets,
                        backWallMat,
                        makeSlopedQuad(
                          sx + outNx * recD, sz + outNz * recD, yAt(ts), yAt(ts) + openH + 0.08,
                          ex + outNx * recD, ez + outNz * recD, yAt(te), yAt(te) + openH + 0.08,
                          inx, inz, 0.26, 1.0 / innerH
                        )
                      );
                      pushBucket(
                        targetBuckets,
                        backWallMat,
                        makeSlopedQuad(sx, sz, yAt(ts), yAt(ts) + openH + 0.08, sx + outNx * recD, sz + outNz * recD, yAt(ts), yAt(ts) + openH + 0.08, dx, dz, 0.26, 1.0 / innerH)
                      );
                      pushBucket(
                        targetBuckets,
                        backWallMat,
                        makeSlopedQuad(ex + outNx * recD, ez + outNz * recD, yAt(te), yAt(te) + openH + 0.08, ex, ez, yAt(te), yAt(te) + openH + 0.08, -dx, -dz, 0.26, 1.0 / innerH)
                      );
                      pushBucket(targetBuckets, 'terrazzoFloor', makeOrientedBox(mx + outNx * (recD * 0.5), my + 0.008, mz + outNz * (recD * 0.5), ow + 0.08, 0.02, recD + 0.06, angleY));
                    }
                  }
                }
              }
            }
          }

          if (insideAtriumBox || len < 0.08) continue;
          // Split into exposed courtyard/outer runs vs true interior wall-cavity runs!
          const expRuns = this._extractExposedRuns(flObj, room, x1, z1, x2, z2, outNx, outNz);
          for (const er of expRuns) {
            if (er.exposed) {
              const erMidX = (er.x1 + er.x2) * 0.5;
              const erMidZ = (er.z1 + er.z2) * 0.5;
              if (
                (floorId === 'A' || floorId === '1' || floorId === '2' || floorId === '3') &&
                erMidX > 153.0 &&
                erMidZ > -12.00 &&
                erMidZ < 8.55
              ) {
                continue;
              }
              const ey0 = baseY + this.getSlopeY(er.x1);
              const ey1 = baseY + this.getSlopeY(er.x2);
              const isExpDietrich =
                (floorId === 'A' || floorId === '1' || floorId === '2' || floorId === '3') &&
                (er.x1 > 143.0 || er.x2 > 143.0) &&
                erMidZ > -22.2 &&
                erMidZ < 17.6;
              pushBucket(
                targetBuckets,
                isExpDietrich ? 'dietrichBuffBrick' : 'exteriorBrickWall',
                makeSlopedQuad(
                  er.x1 + outNx * 0.03, er.z1 + outNz * 0.03, ey0 - 0.005, ey0 + shellH,
                  er.x2 + outNx * 0.03, er.z2 + outNz * 0.03, ey1 - 0.005, ey1 + shellH,
                  outNx, outNz, 0.35, 0.35
                )
              );
              emitShellCorniceParapetAndPlinth(targetBuckets, er.x1, er.z1, er.x2, er.z2, outNx, outNz, shellH, isExpDietrich && floorId === '3');
              pushShellFacadeSeg(er.x1, er.z1, er.x2, er.z2, outNx, outNz, shellH, false, targetBuckets);
            } else {
              const bridgeDepth = Math.min(1.15, er.cavityDist * 0.62 + 0.08);
              emitHorizontalCavityStrip(targetBuckets, er.x1, er.z1, er.x2, er.z2, outNx, outNz, bridgeDepth, shellH, allowRoomSoffit, -0.075);
            }
          }
          continue;
        }

        // Skip Floor 2's interior Atrium-backing walls (259 & 260 face the Atrium interior, not exterior space; hide when Floor 1 is active!)
        if (
          floorId === '2' &&
          ((room.id === '259' && Math.abs(eMidZ + 7.22) < 0.25 && eMidX > 139.4 && eMidX < 152.0) ||
           (room.id === '260' && Math.abs(eMidZ - 1.83) < 0.25 && eMidX > 139.0 && eMidX < 152.5))
        ) {
          if (hasShellWindows) {
            pushBucket(lun259Buckets, baseWallMat, makeSlopedQuad(x1, z1, yAt(0), yAt(0) + innerH, x2, z2, yAt(1), yAt(1) + innerH, inx, inz, 0.26, 1.0 / innerH));
          }
          continue;
        }
        // Skip Floor 2 balcony inner edge inside Atrium
        if (floorId === '2' && eMidX > 138.8 && eMidX < 140.2 && eMidZ > -5.75 && eMidZ < 1.82) {
          continue;
        }
        // Skip recessed north hoistway wall on 279/175/A49 in ExteriorShell (380 shaft builds the 3-story wall + Pod 4 airlock!)
        if (
          ((floorId === '2' && room.id === '279') ||
            (floorId === '1' && room.id === '175') ||
            (floorId === 'A' && room.id === 'A49')) &&
          Math.abs(eMidZ + 9.08) < 0.22
        ) {
          continue;
        }

        // Skip raw central Dietrich East Pavilion edges (x > 153, z in [-12.00, +8.55]) on Floors A-3:
        // _buildDietrichEastPavilionGroup builds the full foundation, symmetrical Beaux-Arts pavilion, vaulted loggia & pediment!
        if (
          (floorId === 'A' || floorId === '1' || floorId === '2' || floorId === '3') &&
          eMidX > 153.0 &&
          eMidZ > -12.00 &&
          eMidZ < 8.55
        ) {
          continue;
        }

        const isDietrichEastWing =
          (floorId === 'A' || floorId === '1' || floorId === '2' || floorId === '3') &&
          (x1 > 143.0 || x2 > 143.0) &&
          eMidZ > -22.2 &&
          eMidZ < 17.6;
        const shellBrickMat = isDietrichEastWing ? 'dietrichBuffBrick' : 'exteriorBrickWall';
        const shellMullionMat = isDietrichEastWing ? 'dietrichGreenMullion' : 'brassTrim';

        const isAtriumEastPortal =
          (floorId === '1' || floorId === '2') &&
          eMidX > 153.0 &&
          eMidZ > -5.85 &&
          eMidZ < 1.95;
        const edgeBuckets = isAtriumEastPortal ? atrBuckets : targetBuckets;

        const ox1 = x1 + outNx * 0.03, oz1 = z1 + outNz * 0.03;
        const ox2 = x2 + outNx * 0.03, oz2 = z2 + outNz * 0.03;

        if (len >= 1.45 && !isWindowlessShellRoom) {
          const isEastPorticoSideBay1 =
            floorId === '1' &&
            x1 > 155.4 &&
            x2 > 155.4 &&
            Math.abs(z1 - z2) < 0.15 &&
            Math.abs(eMidZ) < 7.5;
          const bayCount = isEastPorticoSideBay1 ? 1 : Math.max(1, Math.floor((len - 0.35) / 2.25));
          const baySpan = (len - 0.4) / bayCount;
          const bayPad = isEastPorticoSideBay1 ? Math.max(0.14, (len - 0.4 - 1.24) * 0.5) : 0.14;
          const sillH = 0.72;
          const winTop = 3.38;

          // Outward brick apron & spandrel
          pushBucket(
            edgeBuckets,
            shellBrickMat,
            makeSlopedQuad(ox1, oz1, yAt(0) - 0.005, yAt(0) + sillH, ox2, oz2, yAt(1) - 0.005, yAt(1) + sillH, outNx, outNz, 0.35, 0.35)
          );
          pushBucket(
            edgeBuckets,
            shellBrickMat,
            makeSlopedQuad(ox1, oz1, yAt(0) + winTop, yAt(0) + shellH, ox2, oz2, yAt(1) + winTop, yAt(1) + shellH, outNx, outNz, 0.35, 0.35)
          );
          // Inward room sill wall & lintel
          pushBucket(
            edgeBuckets,
            extWallMat,
            makeSlopedQuad(x1, z1, yAt(0), yAt(0) + sillH, x2, z2, yAt(1), yAt(1) + sillH, inx, inz, 0.35, 0.35)
          );
          pushBucket(
            edgeBuckets,
            extWallMat,
            makeSlopedQuad(x1, z1, yAt(0) + winTop, yAt(0) + innerH, x2, z2, yAt(1) + winTop, yAt(1) + innerH, inx, inz, 0.35, 0.35)
          );

          let cursor = 0;
          for (let b = 0; b < bayCount; b++) {
            const winStart = 0.2 + b * baySpan + bayPad;
            const winEnd = 0.2 + (b + 1) * baySpan - bayPad;
            const t0 = cursor / len;
            const t1 = winStart / len;
            const t2 = winEnd / len;

            if (winStart - cursor > 0.002) {
              pushBucket(
                edgeBuckets,
                shellBrickMat,
                makeSlopedQuad(
                  ox1 + dx * cursor, oz1 + dz * cursor, yAt(t0) + sillH, yAt(t0) + winTop,
                  ox1 + dx * winStart, oz1 + dz * winStart, yAt(t1) + sillH, yAt(t1) + winTop,
                  outNx, outNz, 0.35, 0.35
                )
              );
              pushBucket(
                edgeBuckets,
                extWallMat,
                makeSlopedQuad(
                  x1 + dx * cursor, z1 + dz * cursor, yAt(t0) + sillH, yAt(t0) + winTop,
                  x1 + dx * winStart, z1 + dz * winStart, yAt(t1) + sillH, yAt(t1) + winTop,
                  inx, inz, 0.35, 0.35
                )
              );
            }

            const wMid = (winStart + winEnd) * 0.5;
            const wWidth = winEnd - winStart;
            const wyBase = yAt(wMid / len);
            const wxFrame = x1 + dx * wMid + outNx * 0.06;
            const wzFrame = z1 + dz * wMid + outNz * 0.06;

            // Real transparent glass pane + sill/header/mullions/jambs + carved outer stone sill + cast-iron radiator!
            const isShellAsteroidBreach = floorId === '1' && room.id === '161F' && b === 1;
            pushBucket(edgeBuckets, shellMullionMat, makeOrientedBox(wxFrame, wyBase + sillH, wzFrame, wWidth + 0.12, 0.09, 0.24, angleY));
            pushBucket(
              edgeBuckets,
              'corniceStone',
              makeOrientedBox(x1 + dx * wMid + outNx * 0.175, wyBase + sillH - 0.098, z1 + dz * wMid + outNz * 0.175, wWidth + 0.26, 0.096, 0.21, angleY)
            );
            pushBucket(edgeBuckets, shellMullionMat, makeOrientedBox(wxFrame, wyBase + winTop, wzFrame, wWidth + 0.12, 0.10, 0.24, angleY));
            if (!isShellAsteroidBreach) {
              pushBucket(edgeBuckets, shellMullionMat, makeOrientedBox(wxFrame, wyBase + (sillH + winTop) * 0.5, wzFrame, 0.065, winTop - sillH, 0.16, angleY));
              pushBucket(edgeBuckets, shellMullionMat, makeOrientedBox(wxFrame, wyBase + sillH + (winTop - sillH) * 0.68, wzFrame, wWidth, 0.055, 0.14, angleY));
            } else {
              // Snapped mullions & jagged outward-blown glass shards visible from EVA Pod 4!
              for (const [sy, stubH, tiltZ] of [[sillH + 0.24, 0.42, 0.38], [winTop - 0.26, 0.44, -0.44]]) {
                const stub = makeOrientedBox(wxFrame, wyBase + sy, wzFrame, 0.055, stubH, 0.14, angleY);
                stub.rotateZ(tiltZ);
                pushBucket(edgeBuckets, shellMullionMat, stub);
              }
              const gx0 = x1 + dx * winStart + outNx * 0.06, gz0 = z1 + dz * winStart + outNz * 0.06;
              const gx1 = x1 + dx * winEnd + outNx * 0.06, gz1 = z1 + dz * winEnd + outNz * 0.06;
              const yBot = wyBase + sillH, yTopB = wyBase + winTop;
              for (const [u0, v0, u1, v1, u2, v2] of [
                [0.00, 0.00, 0.32, 0.00, 0.14, 0.42],
                [0.64, 0.00, 1.00, 0.00, 0.84, 0.38],
                [0.00, 1.00, 0.20, 0.58, 0.36, 1.00],
                [0.62, 1.00, 0.80, 0.54, 1.00, 1.00],
              ]) {
                const gSh = new THREE.BufferGeometry();
                const pSh = new Float32Array([
                  gx0 + (gx1 - gx0) * u0, yBot + (yTopB - yBot) * v0, gz0 + (gz1 - gz0) * u0,
                  gx0 + (gx1 - gx0) * u1, yBot + (yTopB - yBot) * v1, gz0 + (gz1 - gz0) * u1,
                  gx0 + (gx1 - gx0) * u2 + outNx * 0.10, yBot + (yTopB - yBot) * v2, gz0 + (gz1 - gz0) * u2 + outNz * 0.10,
                ]);
                const nSh = new Float32Array([outNx, 0, outNz, outNx, 0, outNz, outNx, 0, outNz]);
                const uvSh = new Float32Array([u0, v0, u1, v1, u2, v2]);
                gSh.setAttribute('position', new THREE.BufferAttribute(pSh, 3));
                gSh.setAttribute('normal', new THREE.BufferAttribute(nSh, 3));
                gSh.setAttribute('uv', new THREE.BufferAttribute(uvSh, 2));
                gSh.setIndex([0, 1, 2]);
                pushBucket(edgeBuckets, 'windowGlass', gSh);
              }
            }
            for (const s of [winStart, winEnd]) {
              const ts = s / len;
              pushBucket(edgeBuckets, shellMullionMat, makeOrientedBox(x1 + dx * s + outNx * 0.045, yAt(ts) + (sillH + winTop) * 0.5, z1 + dz * s + outNz * 0.045, 0.07, winTop - sillH, 0.17, angleY));
            }
            // Semicircular forest-green arched fanlight crown on Floor 1 east Dietrich wing windows (Photos 2 & 3!)
            if (isDietrichEastWing && floorId === '1' && outNx > 0.7 && wWidth >= 1.4 && b === Math.floor(bayCount * 0.5)) {
              const rA = wWidth * 0.48;
              pushBucket(
                edgeBuckets,
                'dietrichGreenMullion',
                makeArchRingYZ(wxFrame - 0.02, wxFrame + 0.06, wyBase + winTop, wzFrame, 0.02, rA, 0, Math.PI, 16, 0.35, true)
              );
              pushBucket(
                edgeBuckets,
                'corniceStone',
                makeArchRingYZ(wxFrame + 0.065, wxFrame + 0.115, wyBase + winTop, wzFrame, rA, rA + 0.14, 0, Math.PI, 16, 0.35, true)
              );
            }
            if (wWidth >= 1.2 && b % 2 === 0) {
              const radX = x1 + dx * wMid + inx * 0.14;
              const radZ = z1 + dz * wMid + inz * 0.14;
              pushBucket(edgeBuckets, 'radiatorIron', makeOrientedBox(radX, wyBase + 0.34, radZ, Math.min(1.05, wWidth * 0.65), 0.56, 0.16, angleY));
              pushBucket(edgeBuckets, 'brassTrim', makeOrientedBox(radX, wyBase + 0.63, radZ, Math.min(1.10, wWidth * 0.68), 0.04, 0.18, angleY));
            }
            if (!isShellAsteroidBreach) {
              pushBucket(
                edgeBuckets,
                'windowGlass',
                makeSlopedQuad(
                  x1 + dx * winStart + outNx * 0.06, z1 + dz * winStart + outNz * 0.06, yAt(t1) + sillH, yAt(t1) + winTop,
                  x1 + dx * winEnd + outNx * 0.06, z1 + dz * winEnd + outNz * 0.06, yAt(t2) + sillH, yAt(t2) + winTop,
                  outNx, outNz, 1, 1
                )
              );
            }

            cursor = winEnd;
          }
          if (len - cursor > 0.002) {
            const tc = cursor / len;
            pushBucket(
              edgeBuckets,
              shellBrickMat,
              makeSlopedQuad(
                ox1 + dx * cursor, oz1 + dz * cursor, yAt(tc) + sillH, yAt(tc) + winTop,
                ox2, oz2, yAt(1) + sillH, yAt(1) + winTop,
                outNx, outNz, 0.35, 0.35
              )
            );
            pushBucket(
              edgeBuckets,
              extWallMat,
              makeSlopedQuad(
                x1 + dx * cursor, z1 + dz * cursor, yAt(tc) + sillH, yAt(tc) + winTop,
                x2, z2, yAt(1) + sillH, yAt(1) + winTop,
                inx, inz, 0.35, 0.35
              )
            );
          }
        } else {
          if (len >= 0.08) {
            pushBucket(
              edgeBuckets,
              shellBrickMat,
              makeSlopedQuad(ox1, oz1, yAt(0) - 0.005, yAt(0) + shellH, ox2, oz2, yAt(1) - 0.005, yAt(1) + shellH, outNx, outNz, 0.35, 0.35)
            );
          }
          if (hasShellWindows) {
            pushBucket(
              edgeBuckets,
              extWallMat,
              makeSlopedQuad(x1, z1, yAt(0), yAt(0) + innerH, x2, z2, yAt(1), yAt(1) + innerH, inx, inz, 0.35, 0.35)
            );
          }
        }

        // Overhanging patinated green-copper roof eaves along the Floor 3 flanking Dietrich wings (Photos 2 & 3!)
        if (isDietrichEastWing && floorId === '3' && len >= 0.6) {
          const mxE = (x1 + x2) * 0.5 + outNx * 0.36;
          const mzE = (z1 + z2) * 0.5 + outNz * 0.36;
          const myE = yAt(0.5) + shellH - 0.06;
          pushBucket(edgeBuckets, 'patinatedCopper', makeOrientedBox(mxE, myE + 0.21, mzE, len + 0.08, 0.16, 0.74, angleY));
          pushBucket(edgeBuckets, 'corniceStone', makeOrientedBox(mxE - outNx * 0.12, myE - 0.03, mzE - outNz * 0.12, len + 0.04, 0.16, 0.50, angleY));
        }

        if (len >= 0.08) {
          emitShellCorniceParapetAndPlinth(edgeBuckets, x1, z1, x2, z2, outNx, outNz, shellH, isDietrichEastWing && floorId === '3');
          pushShellFacadeSeg(x1, z1, x2, z2, outNx, outNz, shellH, true, edgeBuckets);
        }
      }
    }

    // 3. Seal all partition-wall facade seams, outer corner bevels & roof/soffit corner cavities!
    for (const br of this._chainFacadeSeamBridges(flObj, shellFacadeSegs)) {
      const bMap = br.a.bMap || mainBuckets;
      const shellH = Math.max(br.a.topH, br.b.topH);
      const by0 = baseY + this.getSlopeY(br.ox1);
      const by1 = baseY + this.getSlopeY(br.ox2);
      const isSeamDietrich =
        (floorId === 'A' || floorId === '1' || floorId === '2' || floorId === '3') &&
        br.ox1 > 143.0 &&
        br.oz1 > -22.2 &&
        br.oz1 < 17.6;
      const seamBrickMat = isSeamDietrich ? 'dietrichBuffBrick' : 'exteriorBrickWall';
      pushBucket(
        bMap,
        seamBrickMat,
        makeSlopedQuad(br.ox1, br.oz1, by0 - 0.005, by0 + shellH, br.ox2, br.oz2, by1 - 0.005, by1 + shellH, br.nx, br.nz, 0.35, 0.35)
      );
      if (br.rawDist >= 0.03) {
        emitShellCorniceParapetAndPlinth(bMap, br.a.ex, br.a.ez, br.b.sx, br.b.sz, br.nx, br.nz, shellH, isSeamDietrich && floorId === '3');
        const bmx = (br.a.ex + br.b.sx) * 0.5;
        const bmz = (br.a.ez + br.b.sz) * 0.5;
        const inDepth = Math.min(1.35, Math.max(0.55, br.rawDist * 0.85));
        const allowSof = (bMap !== rotBuckets) && !this._hasTallRoomBelowAt(fIdx, bmx - br.nx * 0.3, bmz - br.nz * 0.3);
        emitHorizontalCavityStrip(bMap, br.a.ex, br.a.ez, br.b.sx, br.b.sz, -br.nx, -br.nz, inDepth, shellH, allowSof, -0.075);
      }
    }

    // 3b. On Floor 1 ExteriorShell: seal the double-height Baker Hall East Entrance Atrium (y1..y2+4.39m)
    // inside atriumGroup so EVA Pod 4 exterior flights see the complete monumental brick & glass East Portico!
    if (floorId === '1') {
      const ax0 = 139.67, ax1 = 154.85, az0 = -5.69, az1 = 1.77;
      const ay1 = (x) => this.getFloorY('1', x);
      const ay2 = (x) => this.getFloorY('2', x);
      const aTop = (x) => ay2(x) + 4.39;

      // Baker East Foyer red quarry floor & upper roof cap
      const atrShape = new THREE.Shape();
      atrShape.moveTo(ax0, -az0);
      atrShape.lineTo(ax1, -az0);
      atrShape.lineTo(ax1, -az1);
      atrShape.lineTo(ax0, -az1);
      atrShape.closePath();

      const afGeo = new THREE.ShapeGeometry(atrShape);
      afGeo.rotateX(-Math.PI * 0.5);
      const afp = afGeo.attributes.position;
      const afu = afGeo.attributes.uv;
      for (let i = 0; i < afp.count; i++) {
        const vx = afp.getX(i), vz = afp.getZ(i);
        afp.setY(i, ay1(vx) + 0.014);
        afu.setXY(i, vx * 0.34, vz * 0.34);
      }
      afGeo.computeVertexNormals();
      pushBucket(atrBuckets, 'bakerQuarryFloor', afGeo);

      const arGeo = new THREE.ShapeGeometry(atrShape);
      arGeo.rotateX(-Math.PI * 0.5);
      const arp = arGeo.attributes.position;
      const aru = arGeo.attributes.uv;
      for (let i = 0; i < arp.count; i++) {
        const vx = arp.getX(i), vz = arp.getZ(i);
        arp.setY(i, aTop(vx) - 0.02);
        aru.setXY(i, vx * 0.28, vz * 0.28);
      }
      arGeo.computeVertexNormals();
      pushBucket(atrBuckets, 'exteriorRoofTile', arGeo);

      // Inner semicircular arched glass curtain wall & radial fanlight spokes at x = 154.85 (visible from EVA Pod 4!)
      const pZMidA = -1.72;
      const pHalfWA = 3.22;
      const pSpringHA = 4.48;
      const yEA1 = ay1(ax1);
      pushBucket(
        atrBuckets,
        'windowGlass',
        makeSlopedQuad(ax1 - 0.015, pZMidA + pHalfWA, yEA1, yEA1 + pSpringHA, ax1 - 0.015, pZMidA - pHalfWA, yEA1, yEA1 + pSpringHA, 1, 0, 1, 1)
      );
      for (let a = 0; a < 24; a++) {
        const th0 = (a / 24) * Math.PI;
        const th1 = ((a + 1) / 24) * Math.PI;
        const gWin = new THREE.BufferGeometry();
        const pWin = new Float32Array([
          ax1 - 0.015, yEA1 + pSpringHA - 0.04, pZMidA,
          ax1 - 0.015, yEA1 + pSpringHA + Math.sin(th1) * (pHalfWA + 0.04), pZMidA - Math.cos(th1) * (pHalfWA + 0.04),
          ax1 - 0.015, yEA1 + pSpringHA + Math.sin(th0) * (pHalfWA + 0.04), pZMidA - Math.cos(th0) * (pHalfWA + 0.04),
        ]);
        const nWin = new Float32Array([1, 0, 0, 1, 0, 0, 1, 0, 0]);
        const uvWin = new Float32Array([0.5, 0, 1, 1, 0, 1]);
        gWin.setAttribute('position', new THREE.BufferAttribute(pWin, 3));
        gWin.setAttribute('normal', new THREE.BufferAttribute(nWin, 3));
        gWin.setAttribute('uv', new THREE.BufferAttribute(uvWin, 2));
        gWin.setIndex([0, 1, 2]);
        pushBucket(atrBuckets, 'windowGlass', gWin);
      }
      for (const radMul of [1.0, 0.58]) {
        const rM = pHalfWA * radMul;
        pushBucket(
          atrBuckets,
          'darkBronzeMullion',
          makeArchRingYZ(ax1 - 0.04, ax1 + 0.09, yEA1 + pSpringHA, pZMidA, rM - 0.042, rM + 0.042, 0, Math.PI, 28, 0.4, true)
        );
      }
      for (const zOff of [-pHalfWA + 0.05, -1.82, 1.82, pHalfWA - 0.05]) {
        const topH = pSpringHA + Math.sqrt(Math.max(0, pHalfWA * pHalfWA - zOff * zOff)) - 0.03;
        pushBucket(atrBuckets, 'darkBronzeMullion', makeOrientedBox(ax1 + 0.02, yEA1 + topH * 0.5, pZMidA + zOff, 0.12, topH, 0.085, 0));
      }
      for (const hBar of [2.98, pSpringHA]) {
        pushBucket(atrBuckets, 'darkBronzeMullion', makeOrientedBox(ax1 + 0.025, yEA1 + hBar, pZMidA, 0.13, 0.085, pHalfWA * 2 - 0.04, 0));
      }
      // North & South upper atrium clerestory buff-brick cheeks (above Floor 1 roof up to aTop)
      pushBucket(atrBuckets, 'dietrichBuffBrick', makeSlopedQuad(ax0, az0 - 0.03, ay2(ax0) - 0.02, aTop(ax0), ax1, az0 - 0.03, ay2(ax1) - 0.02, aTop(ax1), 0, -1, 0.35, 0.35));
      pushBucket(atrBuckets, 'dietrichBuffBrick', makeSlopedQuad(ax1, az1 + 0.03, ay2(ax1) - 0.02, aTop(ax1), ax0, az1 + 0.03, ay2(ax0) - 0.02, aTop(ax0), 0, 1, 0.35, 0.35));
    }

    const flushInto = (bMap, grp) => {
      for (const [matKey, list] of Object.entries(bMap)) {
        const merged = mergeGeometries(list);
        if (!merged) continue;
        const m = new THREE.Mesh(merged, this.materials[matKey]);
        m.frustumCulled = false;
        grp.add(m);
      }
    };
    flushInto(mainBuckets, mainGroup);
    flushInto(rotBuckets, rotunda319Group);
    flushInto(s219IntBuckets, suite219IntGroup);
    flushInto(lun259Buckets, lunette259Group);
    flushInto(atrBuckets, atriumGroup);

    const entry = { id: floorId, group: rootGroup, rotunda319Group, suite219IntGroup, lunette259Group, atriumGroup };
    this.builtExteriorShells.set(floorId, entry);
    return entry;
  }

  getExteriorHullGroupForFloor(activeFloorId) {
    if (!this.exteriorHullRoot) {
      this.exteriorHullRoot = new THREE.Group();
      this.exteriorHullRoot.name = 'StationExteriorHull';
    }
    for (const fid of ['C', 'B', 'B.5', 'A', '1', '2', '3', '4']) {
      const flObj = this.world.floors.find((f) => f.id === fid);
      if (!flObj || !flObj.rooms) continue;
      let shell = this.builtExteriorShells.get(fid);
      if (!shell) {
        shell = this.buildExteriorShell(fid);
        if (shell) this.exteriorHullRoot.add(shell.group);
      }
      if (shell) {
        shell.group.visible = fid !== activeFloorId;
        shell.rotunda319Group.visible = activeFloorId !== '2';
        if (shell.suite219IntGroup) shell.suite219IntGroup.visible = activeFloorId !== '3';
        if (shell.lunette259Group) shell.lunette259Group.visible = activeFloorId !== '1';
        shell.atriumGroup.visible = activeFloorId !== '1' && activeFloorId !== '2';
      }
    }
    if (!this._dietrichPavilionGroup) {
      this._dietrichPavilionGroup = this._buildDietrichEastPavilionGroup();
      this.exteriorHullRoot.add(this._dietrichPavilionGroup);
    }
    return this.exteriorHullRoot;
  }

  _ensureEvaPodColliderCache() {
    if (this._podExtWallsByFloor) return;
    const cache = new Map();
    let allReady = true;
    for (const fid of ['C', 'B', 'B.5', 'A', '1', '2', '3', '4']) {
      const flObj = this.world.floors.find((f) => f.id === fid);
      if (!flObj || !flObj.rooms) {
        allReady = false;
        continue;
      }
      const segs = [];
      for (const room of flObj.rooms) {
        for (const e of (room.edges || [])) {
          if (!e.exterior || e.len < 0.02) continue;
          segs.push({
            x1: e.x1,
            z1: e.z1,
            x2: e.x2,
            z2: e.z2,
            nx: e.nx,
            nz: e.nz,
          });
        }
      }
      cache.set(fid, segs);
    }
    if (allReady) this._podExtWallsByFloor = cache;
    return cache;
  }

  /**
   * 3D Exterior Hull Collision for EVA Pod 4 (radius 1.50m + 0.38m claw/window standoff = 1.88m).
   * Guarantees the Pod can fly smoothly around every wing, courtyard, roof, and sub-basement soffit
   * of Baker–Porter Hall, mate into the Pod Bay 4 umbilical collar, and NEVER enter the building!
   */
  resolveEvaPodCollision(prevX, prevY, prevZ, nx, ny, nz) {
    nx = Math.max(-720, Math.min(720, nx));
    ny = Math.max(-240, Math.min(280, ny));
    nz = Math.max(-720, Math.min(720, nz));

    const POD_R = 1.88;
    const POD_HOME_X = -103.51;
    const POD_HOME_Y = this.getFloorY('1', POD_HOME_X) + 3.72 + 1.16;
    const POD_HOME_Z = -11.46;

    // Never allow the pod past the umbilical collar plane along the shaft axis
    if (nx >= -105.2 && nx <= -101.8 && Math.abs(ny - POD_HOME_Y) < 2.2 && nz > POD_HOME_Z) {
      if (prevZ <= POD_HOME_Z + 0.08) nz = POD_HOME_Z;
    }

    // Smoothly keep EVA Pod 4 outside the projecting Dietrich East Beaux-Arts Pavilion & Forecourt Plaza!
    {
      const yEast = this.getFloorY('1', 159.10);
      const yA = this.getFloorY('A', 159.10);
      // 1) Main Pavilion + Pediment volume (x in [154.5, 159.65], z in [-12.05, 8.60], y in [yA - 0.4, yEast + 13.5])
      if (
        nx > 154.2 &&
        nx < 159.65 + POD_R &&
        nz > -12.05 - POD_R &&
        nz < 8.60 + POD_R &&
        ny > yA - 0.4 - POD_R &&
        ny < yEast + 13.5 + POD_R
      ) {
        if (prevY >= yEast + 13.5 + POD_R - 0.55) {
          ny = Math.max(ny, yEast + 13.5 + POD_R);
        } else if (prevZ <= -12.05 - POD_R + 0.45) {
          nz = Math.min(nz, -12.05 - POD_R);
        } else if (prevZ >= 8.60 + POD_R - 0.45) {
          nz = Math.max(nz, 8.60 + POD_R);
        } else {
          nx = Math.max(nx, 159.65 + POD_R);
        }
      }
      // 2) Herringbone Forecourt Plaza slab (x in [159.4, 163.5], z in [-12.3, 8.9], y in [yEast - 0.65, yEast + 0.04])
      if (
        nx > 159.2 &&
        nx < 163.5 + POD_R &&
        nz > -12.3 - POD_R &&
        nz < 8.9 + POD_R &&
        ny > yEast - 0.65 - POD_R &&
        ny < yEast + 0.04 + POD_R
      ) {
        if (prevY >= yEast - 0.20) {
          ny = Math.max(ny, yEast + 0.04 + POD_R);
        } else if (prevY <= yEast - 0.55) {
          ny = Math.min(ny, yEast - 0.65 - POD_R);
        } else if (prevX >= 163.5 + POD_R - 0.55) {
          nx = Math.max(nx, 163.5 + POD_R);
        }
      }
    }

    const wallMap = this._podExtWallsByFloor || this._ensureEvaPodColliderCache();
    const order = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];

    const floorSlabSpan = (fid, x, z) => {
      const flObj = this.world.floors.find((f) => f.id === fid);
      const fy = (flObj ? flObj.baseY : 0) + this.getSlopeY(x);
      const bot = fid === 'C' ? fy - 1.35 : fy - 0.38;
      let topH = 4.88;
      if (fid === '4') topH = 6.45;
      else if (fid === '3' && x >= -127.5 && x <= -105.5 && z >= -13.0 && z <= 8.0) topH = 5.35;
      return [bot, fy + topH];
    };

    for (let pass = 0; pass < 3; pass++) {
      for (let fi = 0; fi < order.length; fi++) {
        const fid = order[fi];
        const [slabBot, slabTop] = floorSlabSpan(fid, nx, nz);
        if (ny < slabBot - POD_R || ny > slabTop + POD_R) continue;

        // 1. Vertical Roof / Foundation Soffit & Interior Polygon Rejection
        const insideRoom = this.findRoomAt(fid, nx, nz);
        if (insideRoom) {
          const hasAbove = fi + 1 < order.length && Boolean(this.findRoomAt(order[fi + 1], nx, nz));
          const hasBelow = fi - 1 >= 0 && Boolean(this.findRoomAt(order[fi - 1], nx, nz));
          if (!hasAbove && prevY >= slabTop + POD_R - 0.65) {
            ny = Math.max(ny, slabTop + POD_R);
            continue;
          }
          if (!hasBelow && prevY <= slabBot - POD_R + 0.65) {
            ny = Math.min(ny, slabBot - POD_R);
            continue;
          }
          // Pushed horizontally against an exterior facade: project out to the closest exterior wall!
          const segs = wallMap.get(fid) || [];
          let bestD2 = Infinity;
          let bestQx = nx, bestQz = nz, bestNx = 0, bestNz = -1;
          for (let i = 0; i < segs.length; i++) {
            const s = segs[i];
            const vx = s.x2 - s.x1, vz = s.z2 - s.z1;
            const l2 = vx * vx + vz * vz;
            if (l2 < 1e-6) continue;
            const t = Math.max(0, Math.min(1, ((nx - s.x1) * vx + (nz - s.z1) * vz) / l2));
            const qx = s.x1 + t * vx, qz = s.z1 + t * vz;
            const d2 = (nx - qx) * (nx - qx) + (nz - qz) * (nz - qz);
            if (d2 < bestD2) {
              bestD2 = d2;
              bestQx = qx;
              bestQz = qz;
              bestNx = s.nx;
              bestNz = s.nz;
            }
          }
          if (Number.isFinite(bestD2)) {
            nx = bestQx + bestNx * (POD_R + 0.05);
            nz = bestQz + bestNz * (POD_R + 0.05);
          }
        }

        // 2. Smooth Sphere-vs-Exterior-Wall-Segment Sliding
        if (ny < slabBot - 1.35 || ny > slabTop + 1.35) continue;
        const inDockSlot =
          Math.abs(nx - POD_HOME_X) <= 0.62 &&
          Math.abs(ny - POD_HOME_Y) <= 0.72 &&
          nz <= POD_HOME_Z + 0.04;
        const segs = wallMap.get(fid) || [];
        for (let i = 0; i < segs.length; i++) {
          const s = segs[i];
          if (
            inDockSlot &&
            Math.max(s.z1, s.z2) < -8.85 &&
            Math.min(s.x1, s.x2) <= -101.8 &&
            Math.max(s.x1, s.x2) >= -105.2
          ) {
            // Allow Pod 4 to back up to z = -11.46 against the umbilical collar at z = -10.14!
            nz = Math.min(nz, POD_HOME_Z);
            continue;
          }
          const minX = Math.min(s.x1, s.x2) - POD_R;
          const maxX = Math.max(s.x1, s.x2) + POD_R;
          if (nx < minX || nx > maxX) continue;
          const minZ = Math.min(s.z1, s.z2) - POD_R;
          const maxZ = Math.max(s.z1, s.z2) + POD_R;
          if (nz < minZ || nz > maxZ) continue;

          const vx = s.x2 - s.x1;
          const vz = s.z2 - s.z1;
          const l2 = vx * vx + vz * vz;
          if (l2 < 1e-6) continue;
          const t = Math.max(0, Math.min(1, ((nx - s.x1) * vx + (nz - s.z1) * vz) / l2));
          const qx = s.x1 + t * vx;
          const qz = s.z1 + t * vz;
          const dx = nx - qx;
          const dz = nz - qz;
          const d2 = dx * dx + dz * dz;
          if (d2 < POD_R * POD_R) {
            if (d2 > 1e-6) {
              const d = Math.sqrt(d2);
              const push = POD_R - d;
              nx += (dx / d) * push;
              nz += (dz / d) * push;
            } else {
              nx += s.nx * POD_R;
              nz += s.nz * POD_R;
            }
          }
        }
      }
    }

    // Hard anti-tunneling invariant: if still inside any solid floor volume, hold previous exterior position!
    for (let fi = 0; fi < order.length; fi++) {
      const fid = order[fi];
      const [slabBot, slabTop] = floorSlabSpan(fid, nx, nz);
      if (ny >= slabBot - 1.30 && ny <= slabTop + 1.30 && this.findRoomAt(fid, nx, nz)) {
        return [prevX, prevY, prevZ, true];
      }
    }

    return [nx, ny, nz, false];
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
    c.width = 384;
    c.height = 480;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#231b14';
    ctx.fillRect(0, 0, 384, 480);
    ctx.strokeStyle = '#cfa24e';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 360, 456);
    ctx.strokeStyle = '#9c7836';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, 328, 424);

    ctx.fillStyle = '#f2d48f';
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('MARIANNA BROWN DIETRICH', 192, 60, 296);
    ctx.fillStyle = '#d9b872';
    ctx.font = 'bold 11.5px Georgia, serif';
    ctx.fillText('COLLEGE OF HUMANITIES & SOCIAL SCIENCES', 192, 82, 296);

    // Gold-framed portrait medallion in upper center
    ctx.strokeStyle = '#d4aa56';
    ctx.lineWidth = 4;
    ctx.strokeRect(136, 100, 112, 134);
    ctx.fillStyle = '#6e532b';
    ctx.beginPath(); ctx.arc(192, 148, 22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(192, 214, 38, Math.PI, 0); ctx.fill();

    ctx.fillStyle = '#f5dfa6';
    ctx.font = 'italic bold 19px Georgia, serif';
    ctx.fillText('Marianna Brown Dietrich', 192, 266, 296);
    ctx.fillStyle = '#cfa968';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('1906 – 1999', 192, 290, 296);

    const lines = [
      'Named in lasting tribute by her son,',
      'William S. Dietrich II, whose historic',
      '2011 endowment sustains inquiry across',
      'philosophy, history, languages, psychology,',
      'statistics, and decision sciences aboard',
      'Baker–Porter Station.',
    ];
    ctx.fillStyle = '#dfd0b0';
    ctx.font = '13.5px Georgia, serif';
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, 192, 324 + idx * 21, 292);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this._mariannaPlaqueMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.45 });
    return this._mariannaPlaqueMat;
  }

  _getDietrichBannerMat(kind) {
    if (!this._dietrichBannerMats) this._dietrichBannerMats = {};
    if (this._dietrichBannerMats[kind]) return this._dietrichBannerMats[kind];
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 800;
    const ctx = c.getContext('2d');
    if (ctx && typeof ctx.createLinearGradient === 'function') {
      const grad = ctx.createLinearGradient(0, 0, 0, 800);
      if (kind === 'cmu') {
        grad.addColorStop(0.0, '#4c1d6e');
        grad.addColorStop(0.32, '#8b1e4b');
        grad.addColorStop(0.65, '#b91c32');
        grad.addColorStop(1.0, '#c41e3a');
      } else {
        grad.addColorStop(0.0, '#6b21a8');
        grad.addColorStop(0.35, '#a21caf');
        grad.addColorStop(0.70, '#ca1f48');
        grad.addColorStop(1.0, '#d62839');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 160, 800);

      // Diagonal CMU tartan geometric weave in upper third (matching reference photos!)
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.lineWidth = 14;
      for (let y = -120; y < 340; y += 54) {
        ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(180, y + 180); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(180, y); ctx.lineTo(-20, y + 180); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.18)';
      ctx.lineWidth = 4;
      for (let y = -100; y < 340; y += 54) {
        ctx.beginPath(); ctx.moveTo(-20, y + 12); ctx.lineTo(180, y + 192); ctx.stroke();
      }
      ctx.restore();

      // Vertical bottom-to-top white serif campus banner typography (explicit maxWidth prevents any clipping!)
      ctx.save();
      ctx.translate(92, 764);
      ctx.rotate(-Math.PI * 0.5);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      if (kind === 'cmu') {
        ctx.font = 'bold 31px Georgia, serif';
        ctx.fillText('Carnegie Mellon University', 0, 0, 680);
      } else {
        ctx.font = 'bold 21.5px Georgia, serif';
        ctx.fillText('Dietrich College of Humanities and Social Sciences', 0, -4, 700);
      }
      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.62,
      metalness: 0.04,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this._dietrichBannerMats[kind] = mat;
    return mat;
  }

  _getBakerHallSignMat() {
    if (this._bakerHallSignMat) return this._bakerHallSignMat;
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#1e242b';
      ctx.fillRect(0, 0, 512, 256);
      // Red Carnegie Mellon square emblem in top-right corner (Photo 4!)
      ctx.fillStyle = '#c41230';
      ctx.fillRect(396, 0, 116, 96);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 14px "Helvetica Neue", Arial, sans-serif';
      ctx.fillText('Carnegie', 454, 34, 100);
      ctx.fillText('Mellon', 454, 53, 100);
      ctx.fillText('University', 454, 72, 100);
      ctx.textAlign = 'left';

      // Main "Baker Hall" & "4825 Frew St." lettering
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 42px "Helvetica Neue", Arial, sans-serif';
      ctx.fillText('Baker Hall', 28, 152, 230);
      ctx.fillStyle = '#c41230';
      ctx.fillRect(262, 132, 34, 18);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '24px "Helvetica Neue", Arial, sans-serif';
      ctx.fillText('4825 Frew St.', 28, 198);

      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 218); ctx.lineTo(512, 218); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this._bakerHallSignMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.42,
      metalness: 0.22,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    return this._bakerHallSignMat;
  }

  /**
   * Monumental 1914 Henry Hornbostel Beaux-Arts Dietrich College / Baker Hall East Entrance Pavilion:
   * - Pale Kittanning buff-brick central pavilion (x = 159.36, z = -11.94 .. +8.50) symmetric on pZMid = -1.72
   * - Deep barrel-vaulted terracotta entrance loggia (x = 154.88 .. 159.36) with side windows & pendant lantern
   * - Four colossal two-story pilasters + vertical CMU & Dietrich crimson banners + tapered stone planters
   * - Dark forest-green multi-pane Floor 1 & Floor 2 windows + bronze spandrel plaques
   * - Classical 3-tier limestone entablature, 3-panel terracotta tympanum pediment & patinated green-copper gable roof
   * - Herringbone red-brick forecourt plaza & "Baker Hall · 4825 Frew St." campus monument sign
   */
  _buildDietrichEastPavilionGroup() {
    const grp = new THREE.Group();
    grp.name = 'DietrichEastPavilion';

    const buckets = {};
    const addB = (matKey, geo) => {
      if (!geo) return;
      if (!buckets[matKey]) buckets[matKey] = [];
      buckets[matKey].push(geo);
    };

    const xBack = 154.86;
    const xWing = 157.88;
    const xPav = 159.36;
    const zMid = -1.72;
    const pavHalfZ = 10.22; // z = -11.94 .. +8.50
    const zPavN = zMid - pavHalfZ;
    const zPavS = zMid + pavHalfZ;

    const archHalfZ = 3.22; // z = -4.94 .. +1.50 (matches inner glass arch!)
    const zArchN = zMid - archHalfZ;
    const zArchS = zMid + archHalfZ;

    const yBase = this.getFloorY('1', 159.10);
    const yFloorA = this.getFloorY('A', 159.10);
    const archSpringH = 4.48;
    const entabBotH = 8.55;
    const entabTopH = 9.56;
    const pedPeakH = 12.78;

    // -----------------------------------------------------------------------
    // 1. Deep Recessed Terracotta Barrel-Vaulted Loggia (x = 154.88 .. 159.36)
    // -----------------------------------------------------------------------
    const logLen = xPav - xBack;
    const logMidX = (xBack + xPav) * 0.5;
    for (const [zWall, inNz] of [[zArchN, 1], [zArchS, -1]]) {
      // Side walls with recessed forest-green multi-pane window bay (x = 156.25 .. 157.95, y = 0.86 .. 3.38)
      const wX0 = 156.25, wX1 = 157.95, wSill = 0.86, wTop = 3.38;
      addB('terracottaLoggiaBrick', makeSlopedQuad(xBack, zWall, yBase + 0.52, yBase + archSpringH, wX0, zWall, yBase + 0.52, yBase + archSpringH, 0, inNz, 0.35, 0.35));
      addB('terracottaLoggiaBrick', makeSlopedQuad(wX1, zWall, yBase + 0.52, yBase + archSpringH, xPav, zWall, yBase + 0.52, yBase + archSpringH, 0, inNz, 0.35, 0.35));
      addB('terracottaLoggiaBrick', makeSlopedQuad(wX0, zWall, yBase + 0.52, yBase + wSill, wX1, zWall, yBase + 0.52, yBase + wSill, 0, inNz, 0.35, 0.35));
      addB('terracottaLoggiaBrick', makeSlopedQuad(wX0, zWall, yBase + wTop, yBase + archSpringH, wX1, zWall, yBase + wTop, yBase + archSpringH, 0, inNz, 0.35, 0.35));
      // Warm interior window backing + forest-green sash mullions + limestone sill (Photo 4!)
      const wMidX = (wX0 + wX1) * 0.5;
      const wW = wX1 - wX0;
      const wH = wTop - wSill;
      const wZ = zWall - inNz * 0.10;
      addB('exteriorWindowGlow', makeSlopedQuad(wX0, wZ - inNz * 0.08, yBase + wSill, yBase + wTop, wX1, wZ - inNz * 0.08, yBase + wSill, yBase + wTop, 0, inNz, 1, 1));
      addB('windowGlass', makeSlopedQuad(wX0, wZ, yBase + wSill, yBase + wTop, wX1, wZ, yBase + wSill, yBase + wTop, 0, inNz, 1, 1));
      addB('corniceStone', makeOrientedBox(wMidX, yBase + wSill - 0.05, zWall + inNz * 0.08, wW + 0.22, 0.10, 0.12, 0));
      addB('dietrichGreenMullion', makeOrientedBox(wMidX, yBase + wTop + 0.045, wZ + inNz * 0.045, wW + 0.12, 0.08, 0.05, 0));
      for (const fx of [-wW * 0.5, -wW * 0.165, wW * 0.165, wW * 0.5]) {
        addB('dietrichGreenMullion', makeOrientedBox(wMidX + fx, yBase + wSill + wH * 0.5, wZ + inNz * 0.045, 0.045, wH, 0.045, 0));
      }
      for (const fy of [0.25, 0.50, 0.75]) {
        addB('dietrichGreenMullion', makeOrientedBox(wMidX, yBase + wSill + wH * fy, wZ + inNz * 0.045, wW, 0.038, 0.042, 0));
      }
      // Pale limestone base dado inside the loggia (y = 0 .. 0.52, zero overlap with brick starting at 0.52!)
      addB('corniceStone', makeOrientedBox(logMidX, yBase + 0.26, zWall + inNz * 0.04, logLen - 0.08, 0.50, 0.06, 0));
    }
    // Semicircular coffered terracotta barrel vault overhead (24 segments) + transverse ribs
    for (let a = 0; a < 24; a++) {
      const th0 = (a / 24) * Math.PI;
      const th1 = ((a + 1) / 24) * Math.PI;
      const z0 = zMid - Math.cos(th0) * archHalfZ;
      const z1 = zMid - Math.cos(th1) * archHalfZ;
      const y0 = yBase + archSpringH + Math.sin(th0) * archHalfZ;
      const y1v = yBase + archSpringH + Math.sin(th1) * archHalfZ;
      const gSeg = new THREE.BufferGeometry();
      const pos = new Float32Array([
        xBack, y0, z0,
        xPav,  y0, z0,
        xPav,  y1v, z1,
        xBack, y1v, z1,
      ]);
      const midTh = (th0 + th1) * 0.5;
      const ny = -Math.sin(midTh);
      const nz = Math.cos(midTh);
      const nrm = new Float32Array([0, ny, nz, 0, ny, nz, 0, ny, nz, 0, ny, nz]);
      const uvs = new Float32Array([0, 0, logLen * 0.35, 0, logLen * 0.35, 0.25, 0, 0.25]);
      gSeg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      gSeg.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      gSeg.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      gSeg.setIndex([0, 2, 1, 0, 3, 2]);
      addB('terracottaLoggiaBrick', gSeg);
    }
    for (const rxRib of [155.35, 157.15, 158.95]) {
      addB(
        'terracottaLoggiaBrick',
        makeArchRingYZ(rxRib - 0.09, rxRib + 0.09, yBase + archSpringH, zMid, archHalfZ - 0.06, archHalfZ + 0.02, 0, Math.PI, 24, 0.35, true)
      );
    }
    // Hanging black-iron & glowing milk-glass vestibule pendant lantern (Photo 4!)
    const lx = 157.30;
    const crownY = yBase + archSpringH + archHalfZ;
    addB('darkBronzeMullion', makeOrientedBox(lx, crownY - 0.32, zMid, 0.04, 0.64, 0.04, 0));
    addB('darkBronzeMullion', makeOrientedBox(lx, crownY - 0.66, zMid, 0.34, 0.07, 0.34, 0));
    const pendGlobe = new THREE.SphereGeometry(0.16, 12, 10);
    pendGlobe.scale(1.0, 0.85, 1.0);
    pendGlobe.translate(lx, crownY - 0.78, zMid);
    addB('milkGlassGlobe', pendGlobe);

    // -----------------------------------------------------------------------
    // 2. Monumental Buff-Brick Pavilion Facade, Arch Surround & Side Returns
    // -----------------------------------------------------------------------
    // Lower granite/limestone foundation skirt strictly from Level A up to Floor 1 (yBase), zero overlap with upper buff brick!
    addB('hullFoundationStone', makeSlopedQuad(xPav, zPavS, yFloorA - 0.25, yBase, xPav, zPavN, yFloorA - 0.25, yBase, 1, 0, 0.32, 0.32));
    addB('hullFoundationStone', makeSlopedQuad(xWing, zPavN, yFloorA - 0.25, yBase, xPav, zPavN, yFloorA - 0.25, yBase, 0, -1, 0.32, 0.32));
    addB('hullFoundationStone', makeSlopedQuad(xPav, zPavS, yFloorA - 0.25, yBase, xWing, zPavS, yFloorA - 0.25, yBase, 0, 1, 0.32, 0.32));
    // Buff-brick upper side returns strictly from yBase .. entabBotH
    addB('dietrichBuffBrick', makeSlopedQuad(xWing, zPavN, yBase, yBase + entabBotH, xPav, zPavN, yBase, yBase + entabBotH, 0, -1, 0.35, 0.35));
    addB('dietrichBuffBrick', makeSlopedQuad(xPav, zPavS, yBase, yBase + entabBotH, xWing, zPavS, yBase, yBase + entabBotH, 0, 1, 0.35, 0.35));

    // Water-table limestone plinth blocks flanking the arch opening (y = 0 .. 0.72, back face +20mm clear of xPav!)
    for (const [za, zb] of [[zPavN - 0.06, zArchN + 0.02], [zArchS - 0.02, zPavS + 0.06]]) {
      addB('corniceStone', makeOrientedBox(xPav + 0.075, yBase + 0.36, (za + zb) * 0.5, 0.11, 0.71, zb - za, 0));
    }

    // Two flanking window bays at z = -8.52 (north) and z = +5.08 (south), with Floor 1 & Floor 2 forest-green windows!
    const winBayHalfW = 0.86;
    const f1Sill = 0.92, f1Top = 3.68;
    const f2Sill = 4.96, f2Top = 7.46;

    const emitEastBand = (zA, zB, y0, y1h) => {
      if (zB - zA <= 0.005 || y1h - y0 <= 0.005) return;
      addB('dietrichBuffBrick', makeSlopedQuad(xPav, zB, yBase + y0, yBase + y1h, xPav, zA, yBase + y0, yBase + y1h, 1, 0, 0.35, 0.35));
    };

    for (const [bayMidZ, outerZ, innerZ] of [[-8.52, zPavN, zArchN], [5.08, zArchS, zPavS]]) {
      const zLo = Math.min(outerZ, innerZ);
      const zHi = Math.max(outerZ, innerZ);
      const w0 = bayMidZ - winBayHalfW;
      const w1 = bayMidZ + winBayHalfW;

      // Solid buff-brick piers left and right of window column
      emitEastBand(zLo, w0, 0.72, entabBotH);
      emitEastBand(w1, zHi, 0.72, entabBotH);
      // Spandrels below Floor 1 window, between Floor 1 & 2, and above Floor 2 window
      emitEastBand(w0, w1, 0.72, f1Sill);
      emitEastBand(w0, w1, f1Top, f2Sill);
      emitEastBand(w0, w1, f2Top, entabBotH);

      // Recessed rectangular stone/bronze spandrel relief tablet between Floor 1 & Floor 2 windows (back face +40mm clear of xPav!)
      addB('corniceStone', makeOrientedBox(xPav + 0.070, yBase + 4.32, bayMidZ, 0.06, 0.48, 1.18, 0));
      addB('darkBronzeMullion', makeOrientedBox(xPav + 0.125, yBase + 4.32, bayMidZ, 0.03, 0.32, 0.96, 0));

      // Floor 1 & Floor 2 forest-green multi-pane windows (recessed 12cm into brick reveal!)
      for (const [sill, top, rows] of [[f1Sill, f1Top, 4], [f2Sill, f2Top, 3]]) {
        const wW = w1 - w0;
        const wH = top - sill;
        const wx = xPav - 0.12;
        // Brick window jamb reveals (left, right, head)
        addB('dietrichBuffBrick', makeSlopedQuad(wx, w0, yBase + sill, yBase + top, xPav, w0, yBase + sill, yBase + top, 0, 1, 0.35, 0.35));
        addB('dietrichBuffBrick', makeSlopedQuad(xPav, w1, yBase + sill, yBase + top, wx, w1, yBase + sill, yBase + top, 0, -1, 0.35, 0.35));
        addB('corniceStone', makeOrientedBox(xPav + 0.09, yBase + sill - 0.065, bayMidZ, 0.12, 0.11, wW + 0.24, 0));
        addB('windowGlass', makeSlopedQuad(wx, w1, yBase + sill, yBase + top, wx, w0, yBase + sill, yBase + top, 1, 0, 1, 1));
        // Outer frame & multi-pane sash grid in dark forest green (+45mm clear of glass!)
        addB('dietrichGreenMullion', makeOrientedBox(wx + 0.065, yBase + top - 0.035, bayMidZ, 0.045, 0.07, wW, 0));
        addB('dietrichGreenMullion', makeOrientedBox(wx + 0.065, yBase + sill + 0.035, bayMidZ, 0.045, 0.07, wW, 0));
        for (const zf of [-0.5, -0.167, 0.167, 0.5]) {
          addB('dietrichGreenMullion', makeOrientedBox(wx + 0.065, yBase + sill + wH * 0.5, bayMidZ + zf * wW, 0.042, wH, 0.048, 0));
        }
        for (let r = 1; r < rows; r++) {
          addB('dietrichGreenMullion', makeOrientedBox(wx + 0.065, yBase + sill + (r / rows) * wH, bayMidZ, 0.040, 0.042, wW, 0));
        }
      }
    }

    // Semicircular buff-brick arch spandrels above the grand arch (zArchN .. zArchS up to entabBotH)
    for (let a = 0; a < 28; a++) {
      const th0 = (a / 28) * Math.PI;
      const th1 = ((a + 1) / 28) * Math.PI;
      const za = zMid - Math.cos(th0) * archHalfZ;
      const zb = zMid - Math.cos(th1) * archHalfZ;
      const ya = yBase + archSpringH + Math.sin(th0) * archHalfZ;
      const yb = yBase + archSpringH + Math.sin(th1) * archHalfZ;
      addB(
        'dietrichBuffBrick',
        makeSlopedQuad(xPav, zb, yb, yBase + entabBotH, xPav, za, ya, yBase + entabBotH, 1, 0, 0.35, 0.35)
      );
    }
    // Molded pale-limestone outer archivolt surround + impost blocks + crown keystone (back faces >= +40mm clear of xPav!)
    addB(
      'corniceStone',
      makeArchRingYZ(xPav + 0.042, xPav + 0.125, yBase + archSpringH, zMid, archHalfZ - 0.02, archHalfZ + 0.36, 0, Math.PI, 28, 0.35, true)
    );
    addB(
      'corniceStone',
      makeArchRingYZ(xPav + 0.130, xPav + 0.175, yBase + archSpringH, zMid, archHalfZ + 0.22, archHalfZ + 0.42, 0, Math.PI, 28, 0.35, true)
    );
    addB('corniceStone', makeOrientedBox(xPav + 0.155, yBase + archSpringH + archHalfZ + 0.22, zMid, 0.18, 0.62, 0.46, 0));
    for (const zImp of [zArchN - 0.18, zArchS + 0.18]) {
      addB('corniceStone', makeOrientedBox(xPav + 0.09, yBase + archSpringH * 0.5 + 0.36, zImp, 0.09, archSpringH - 0.72, 0.36, 0));
      addB('corniceStone', makeOrientedBox(xPav + 0.13, yBase + archSpringH, zImp, 0.16, 0.18, 0.48, 0));
    }

    // -----------------------------------------------------------------------
    // 3. Four Colossal Two-Story Pilasters + CMU & Dietrich Vertical Banners
    // -----------------------------------------------------------------------
    const pilasterZs = [zPavN + 0.66, zMid - 4.22, zMid + 4.22, zPavS - 0.66];
    for (const pz of pilasterZs) {
      const pilH = entabBotH - 1.34;
      addB('corniceStone', makeOrientedBox(xPav + 0.1225, yBase + 0.84, pz, 0.155, 0.22, 1.32, 0));
      addB('dietrichBuffBrick', makeOrientedBox(xPav + 0.0825, yBase + 0.96 + pilH * 0.5, pz, 0.135, pilH, 1.18, 0));
      // Tuscan limestone necking + echinus + abacus capital
      addB('corniceStone', makeOrientedBox(xPav + 0.1275, yBase + entabBotH - 0.31, pz, 0.165, 0.11, 1.28, 0));
      addB('corniceStone', makeOrientedBox(xPav + 0.1575, yBase + entabBotH - 0.12, pz, 0.225, 0.22, 1.42, 0));
    }

    // Crimson vertical banners on the two inner colossal pilasters (South/Left = CMU, North/Right = Dietrich!)
    for (const [pz, kind] of [[zMid + 4.22, 'cmu'], [zMid - 4.22, 'dietrich']]) {
      const banW = 0.70;
      const banH = 5.65;
      const banY = yBase + 4.58;
      const banX = xPav + 0.235;
      const bannerMesh = new THREE.Mesh(new THREE.PlaneGeometry(banW, banH), this._getDietrichBannerMat(kind));
      bannerMesh.position.set(banX, banY, pz);
      bannerMesh.rotation.y = Math.PI * 0.5;
      grp.add(bannerMesh);
      // Top & bottom stainless banner outrigger rods
      for (const dy of [-banH * 0.5 - 0.02, banH * 0.5 + 0.02]) {
        addB('darkBronzeMullion', makeOrientedBox(banX - 0.03, banY + dy, pz, 0.10, 0.035, banW + 0.10, 0));
      }
    }

    // Dark-bronze rainwater downspouts in both re-entrant pavilion corners (Photos 2–4!)
    for (const zPipe of [zPavN - 0.14, zPavS + 0.14]) {
      addB('darkBronzeMullion', makeOrientedBox(xWing + 0.19, yBase + entabTopH * 0.5, zPipe, 0.11, entabTopH, 0.11, 0));
    }

    // -----------------------------------------------------------------------
    // 4. Classical 3-Tier Limestone Entablature, 3-Panel Terracotta Pediment & Patinated Green-Copper Gable Roof
    // -----------------------------------------------------------------------
    const pavW = zPavS - zPavN;
    // Classical 3-Tier Limestone Entablature (non-overlapping vertical bands: 8.55..8.91, 8.92..9.26, 9.27..9.56!)
    addB('corniceStone', makeOrientedBox((xWing + xPav + 0.22) * 0.5, yBase + entabBotH + 0.18, zMid, (xPav + 0.22) - xWing, 0.35, pavW + 0.26, 0));
    addB('corniceStone', makeOrientedBox((xWing + xPav + 0.18) * 0.5, yBase + entabBotH + 0.54, zMid, (xPav + 0.18) - xWing, 0.33, pavW + 0.20, 0));
    addB('corniceStone', makeOrientedBox((xWing + xPav + 0.56) * 0.5, yBase + entabTopH - 0.14, zMid, (xPav + 0.56) - xWing, 0.27, pavW + 0.88, 0));

    // Buff-brick triangular pediment face at xPav + 0.02
    {
      const gPed = new THREE.BufferGeometry();
      const pos = new Float32Array([
        xPav + 0.02, yBase + entabTopH, zPavS + 0.10,
        xPav + 0.02, yBase + entabTopH, zPavN - 0.10,
        xPav + 0.02, yBase + pedPeakH,  zMid,
      ]);
      const nrm = new Float32Array([1, 0, 0, 1, 0, 0, 1, 0, 0]);
      const uvs = new Float32Array([0, 0, pavW * 0.30, 0, pavW * 0.15, (pedPeakH - entabTopH) * 0.30]);
      gPed.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      gPed.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      gPed.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      gPed.setIndex([0, 1, 2]);
      addB('dietrichBuffBrick', gPed);
    }

    // Recessed warm-terracotta brick triangular tympanum panel + 2 vertical brick ribs + limestone frame (all >= 45mm proud!)
    {
      const tymHalfZ = 7.35;
      const tymBaseY = yBase + entabTopH + 0.44;
      const tymPeakY = yBase + pedPeakH - 0.66;
      const xTym = xPav + 0.070;
      const gTym = new THREE.BufferGeometry();
      const pos = new Float32Array([
        xTym, tymBaseY, zMid + tymHalfZ,
        xTym, tymBaseY, zMid - tymHalfZ,
        xTym, tymPeakY, zMid,
      ]);
      const nrm = new Float32Array([1, 0, 0, 1, 0, 0, 1, 0, 0]);
      const uvs = new Float32Array([0, 0, tymHalfZ * 0.65, 0, tymHalfZ * 0.32, (tymPeakY - tymBaseY) * 0.35]);
      gTym.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      gTym.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      gTym.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      gTym.setIndex([0, 1, 2]);
      addB('terracottaLoggiaBrick', gTym);

      // Stepped limestone base sill & raking frame around the terracotta tympanum + 2 vertical brick dividers!
      addB('corniceStone', makeOrientedBox(xPav + 0.135, tymBaseY - 0.07, zMid, 0.09, 0.14, tymHalfZ * 2 + 0.32, 0));
      addB('corniceStone', makeOrientedBox(xPav + 0.175, tymBaseY - 0.22, zMid, 0.12, 0.14, 6.80, 0));
      for (const zDiv of [-2.45, 2.45]) {
        const divTop = tymPeakY - (Math.abs(zDiv) / tymHalfZ) * (tymPeakY - tymBaseY) - 0.14;
        const divH = Math.max(0.2, divTop - (tymBaseY + 0.04));
        addB('terracottaLoggiaBrick', makeOrientedBox(xTym + 0.026, tymBaseY + 0.04 + divH * 0.5, zMid + zDiv, 0.032, divH, 0.24, 0));
      }
      for (const side of [-1, 1]) {
        const dz = side * tymHalfZ;
        const dy = tymBaseY - tymPeakY;
        const rakeLen = Math.hypot(dz, dy) + 0.16;
        const rakeAng = Math.atan2(dy, dz);
        const bar = new THREE.BoxGeometry(0.09, 0.13, rakeLen);
        bar.rotateX(rakeAng);
        bar.translate(xPav + 0.135, (tymBaseY + tymPeakY) * 0.5 + 0.04, zMid + dz * 0.5);
        addB('corniceStone', bar);
      }
    }

    // Deeply overhanging patinated green-copper pitched gable roof & raking dentil eaves (x = 152.20 .. 160.14)
    {
      const xRoofW = 152.20;
      const xRoofE = xPav + 0.78;
      const rSpanX = xRoofE - xRoofW;
      const rMidX = (xRoofW + xRoofE) * 0.5;
      const eaveHalfZ = pavHalfZ + 0.62;
      const eaveY = yBase + entabTopH + 0.02;
      const ridgeY = yBase + pedPeakH + 0.36;
      const slopeLen = Math.hypot(eaveHalfZ, ridgeY - eaveY);
      const slopeAng = Math.atan2(ridgeY - eaveY, eaveHalfZ);

      for (const side of [-1, 1]) {
        const slab = new THREE.BoxGeometry(rSpanX, 0.18, slopeLen + 0.06);
        slab.rotateX(side * slopeAng);
        slab.translate(rMidX, (eaveY + ridgeY) * 0.5, zMid + side * (eaveHalfZ * 0.5 + 0.02));
        addB('patinatedCopper', slab);

        // Limestone raking soffit molding tucked >= 120mm behind front copper drip-edge & >= 80mm below copper underside!
        const rakingStone = new THREE.BoxGeometry(0.68, 0.15, slopeLen - 0.10);
        rakingStone.rotateX(side * slopeAng);
        rakingStone.translate(xPav + 0.30, (eaveY + ridgeY) * 0.5 - 0.25, zMid + side * (eaveHalfZ * 0.5 + 0.02));
        addB('corniceStone', rakingStone);
      }
      // Patinated copper ridge cresting cap sealing the apex seam cleanly
      addB('patinatedCopper', makeOrientedBox(rMidX, ridgeY + 0.11, zMid, rSpanX + 0.04, 0.12, 0.28, 0));

      // West gable closure triangle inset +230mm east of xRoofW & tucked beneath the copper roof slopes (zero Z-fighting with Room 360A!)
      const gWest = new THREE.BufferGeometry();
      const pWest = new Float32Array([
        xRoofW + 0.23, eaveY - 0.36, zPavN - 0.04,
        xRoofW + 0.23, eaveY - 0.36, zPavS + 0.04,
        xRoofW + 0.23, ridgeY - 0.22, zMid,
      ]);
      const nWest = new Float32Array([-1, 0, 0, -1, 0, 0, -1, 0, 0]);
      const uWest = new Float32Array([0, 0, 6, 0, 3, 1.5]);
      gWest.setAttribute('position', new THREE.BufferAttribute(pWest, 3));
      gWest.setAttribute('normal', new THREE.BufferAttribute(nWest, 3));
      gWest.setAttribute('uv', new THREE.BufferAttribute(uWest, 2));
      gWest.setIndex([0, 1, 2]);
      addB('dietrichBuffBrick', gWest);
    }

    // -----------------------------------------------------------------------
    // 5. Herringbone Red-Brick Forecourt Plaza, Tapered Planters & "Baker Hall" Sign
    // -----------------------------------------------------------------------
    {
      const px0 = 154.85, px1 = 163.35;
      const pz0 = zPavN - 0.35, pz1 = zPavS + 0.35;
      const pMidX = (px0 + px1) * 0.5;
      const pSpanX = px1 - px0;
      const pSpanZ = pz1 - pz0;
      // Pale limestone plaza deck (top at yBase - 0.045) + finished stone underside soffit (separated cleanly)
      addB('corniceStone', makeOrientedBox(pMidX, yBase - 0.295, zMid, pSpanX, 0.50, pSpanZ, 0));
      addB('hullFoundationStone', makeOrientedBox(pMidX + 0.06, yBase - 0.625, zMid, pSpanX - 0.24, 0.14, pSpanZ - 0.24, 0));
      // Three inlaid herringbone warm-brick forecourt panels (+55mm proud over limestone deck, bottom buried mid-slab!)
      for (const [zA, zB] of [[zMid - 7.8, zMid - 3.6], [zMid - 2.9, zMid + 2.9], [zMid + 3.6, zMid + 7.8]]) {
        addB('terracottaLoggiaBrick', makeOrientedBox(161.15, yBase - 0.015, (zA + zB) * 0.5, 3.30, 0.05, zB - zA, 0));
      }
      // Loggia red-brick threshold floor inside x = 154.90 .. 159.34 (+57mm proud over limestone deck!)
      addB('terracottaLoggiaBrick', makeOrientedBox((154.90 + 159.34) * 0.5, yBase - 0.013, zMid, 4.44, 0.05, archHalfZ * 2 - 0.14, 0));

      // Two tapered limestone planters + lush shrubs & crimson blossoms beneath the two banners!
      for (const pz of [zMid + 4.22, zMid - 4.22]) {
        const plX = xPav + 0.64;
        const pot = new THREE.CylinderGeometry(0.46, 0.32, 0.64, 4);
        pot.rotateY(Math.PI * 0.25);
        pot.translate(plX, yBase + 0.32, pz);
        addB('corniceStone', pot);
        addB('corniceStone', makeOrientedBox(plX, yBase + 0.65, pz, 0.72, 0.07, 0.72, 0));
        for (const [ox, oy, oz, r] of [[0, 0.86, 0, 0.34], [-0.16, 0.78, 0.14, 0.23], [0.16, 0.79, -0.14, 0.23], [0.12, 0.80, 0.16, 0.21]]) {
          const bush = new THREE.SphereGeometry(r, 10, 8);
          bush.translate(plX + ox, yBase + oy, pz + oz);
          addB('planterFoliage', bush);
        }
      }
      // Two slim conical evergreen arborvitae flanking the outer window jambs (Photos 2–4!)
      for (const tz of [zMid + 6.35, zMid - 6.35]) {
        const cone = new THREE.ConeGeometry(0.32, 1.65, 9);
        cone.translate(xPav + 0.42, yBase + 0.82, tz);
        addB('planterFoliage', cone);
      }

      // CMU "Baker Hall · 4825 Frew St." black & red campus monument sign on the right (Photo 4!)
      const sx = 160.95, sz = zMid - 5.95;
      addB('darkBronzeMullion', makeOrientedBox(sx, yBase + 0.56, sz, 0.08, 0.58, 1.18, 0));
      for (const dzP of [-0.48, 0.48]) {
        addB('darkBronzeMullion', makeOrientedBox(sx, yBase + 0.18, sz + dzP, 0.06, 0.36, 0.06, 0));
      }
      const signFace = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.56), this._getBakerHallSignMat());
      signFace.position.set(sx + 0.068, yBase + 0.56, sz);
      signFace.rotation.y = Math.PI * 0.5;
      grp.add(signFace);
    }

    for (const [matKey, list] of Object.entries(buckets)) {
      const merged = mergeGeometries(list);
      if (!merged) continue;
      const m = new THREE.Mesh(merged, this.materials[matKey]);
      m.frustumCulled = false;
      grp.add(m);
    }
    return grp;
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
    // 1. Double-Height Herringbone Guastavino Barrel Vault (STRICTLY EAST OF X_BALCONY: 139.672..154.85)
    //    Includes vertex-exact Roman groin-lunette penetrations over x = 144.80..149.30 so Floor 2 rooms 259 & 260
    //    have a real unobstructed transparent clerestory sightline down into the Floor 1 foyer!
    // -----------------------------------------------------------------------
    const VAULT_SPRING_H = ATRIUM_LUNETTE_ATR_SILL; // 4.56m above y1(x); crown reaches y1 + 8.29m!
    const lxC = ATRIUM_LUNETTE_XC;
    const lRad = ATRIUM_LUNETTE_RAD;
    const xLunL = lxC - lRad; // 144.80
    const xLunR = lxC + lRad; // 149.30
    const xMidW = (X_BALCONY + xLunL) * 0.5;
    const xMidE = (xLunR + X_EAST) * 0.5;
    const vaultCols = [
      { xa: X_BALCONY, xb: xMidW, tn0: 0, tn1: 0 },
      { xa: xMidW,     xb: xLunL, tn0: 0, tn1: 0 },
    ];
    for (let f = 0; f < ATRIUM_LUNETTE_SEGS; f++) {
      const a0 = (f / ATRIUM_LUNETTE_SEGS) * Math.PI;
      const a1 = ((f + 1) / ATRIUM_LUNETTE_SEGS) * Math.PI;
      vaultCols.push({
        xa: lxC - Math.cos(a0) * lRad,
        xb: lxC - Math.cos(a1) * lRad,
        tn0: Math.asin(Math.min(0.98, (ATRIUM_LUNETTE_ATR_RISE / R_VAULT) * Math.sin(a0))),
        tn1: Math.asin(Math.min(0.98, (ATRIUM_LUNETTE_ATR_RISE / R_VAULT) * Math.sin(a1))),
      });
    }
    vaultCols.push(
      { xa: xLunR, xb: xMidE,  tn0: 0, tn1: 0 },
      { xa: xMidE, xb: X_EAST, tn0: 0, tn1: 0 }
    );

    const thSegs = 24;
    for (const col of vaultCols) {
      const { xa, xb, tn0, tn1 } = col;
      const yaBase = y1(xa) + VAULT_SPRING_H;
      const ybBase = y1(xb) + VAULT_SPRING_H;

      for (let it = 0; it < thSegs; it++) {
        const u0 = it / thSegs;
        const u1 = (it + 1) / thSegs;
        const ta0 = tn0 + u0 * (Math.PI - 2 * tn0);
        const ta1 = tn0 + u1 * (Math.PI - 2 * tn0);
        const tb0 = tn1 + u0 * (Math.PI - 2 * tn1);
        const tb1 = tn1 + u1 * (Math.PI - 2 * tn1);

        const za0 = Z_MID - Math.cos(ta0) * R_VAULT;
        const za1 = Z_MID - Math.cos(ta1) * R_VAULT;
        const zb0 = Z_MID - Math.cos(tb0) * R_VAULT;
        const zb1 = Z_MID - Math.cos(tb1) * R_VAULT;
        const ha0 = Math.sin(ta0) * R_VAULT;
        const ha1 = Math.sin(ta1) * R_VAULT;
        const hb0 = Math.sin(tb0) * R_VAULT;
        const hb1 = Math.sin(tb1) * R_VAULT;

        const g = new THREE.BufferGeometry();
        const pos = new Float32Array([
          xa, yaBase + ha0, za0,
          xb, ybBase + hb0, zb0,
          xb, ybBase + hb1, zb1,
          xa, yaBase + ha1, za1,
        ]);
        const tm = (ta0 + ta1 + tb0 + tb1) * 0.25;
        const ny = -Math.sin(tm);
        const nz = Math.cos(tm);
        const nrm = new Float32Array([0, ny, nz, 0, ny, nz, 0, ny, nz, 0, ny, nz]);
        const uvs = new Float32Array([
          xa * 0.34, ta0 * R_VAULT * 0.34,
          xb * 0.34, tb0 * R_VAULT * 0.34,
          xb * 0.34, tb1 * R_VAULT * 0.34,
          xa * 0.34, ta1 * R_VAULT * 0.34,
        ]);
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
        g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        g.setIndex([0, 1, 2, 0, 2, 3]);
        addGeo('guastavinoCeiling', g);
      }
    }

    // Projecting transverse Guastavino arch ribs framing the lunette cross-vault piers + Triumphal Arch at X_BALCONY!
    // Built as continuous mitered 3D arch rings strictly inside R_VAULT and offset cleanly from X_BALCONY & X_EAST spandrels.
    const ribSpecs = [
      { xMin: X_BALCONY + 0.045, xMax: X_BALCONY + 0.305, mat: 'creamGlazedBrick',  thick: 0.18, thPad: 0.28 }, // strictly above parapet coping & proud of spandrel!
      { xMin: 144.31,            xMax: 144.59,            mat: 'guastavinoCeiling', thick: 0.11, thPad: 0.02 },
      { xMin: 149.51,            xMax: 149.79,            mat: 'guastavinoCeiling', thick: 0.11, thPad: 0.02 },
      { xMin: X_EAST - 0.38,     xMax: X_EAST - 0.12,     mat: 'creamGlazedBrick',  thick: 0.18, thPad: 0.02 }, // strictly clear of xPortal & bronze mullions!
    ];
    for (const rb of ribSpecs) {
      const xMid = (rb.xMin + rb.xMax) * 0.5;
      addGeo(
        rb.mat,
        makeArchRingYZ(
          rb.xMin, rb.xMax,
          y1(xMid) + VAULT_SPRING_H, Z_MID,
          R_VAULT - rb.thick, R_VAULT - 0.008,
          rb.thPad, Math.PI - rb.thPad,
          28, 0.34, false
        )
      );
    }

    // Upper spandrel closure at x = X_BALCONY above the Triumphal Arch up to Floor 2's ceiling (y2 + 4.20 = y1 + 8.60)
    // so looking East from Floor 2 or West from Floor 1 is 100% watertight with zero overlap!
    {
      const xb = X_BALCONY;
      const ySpring = y1(xb) + VAULT_SPRING_H;
      const yCeil2 = y2(xb) + 4.24;
      for (let it = 0; it < 24; it++) {
        const t0 = (it / 24) * Math.PI;
        const t1 = ((it + 1) / 24) * Math.PI;
        const z0 = Z_MID - Math.cos(t0) * R_VAULT;
        const z1 = Z_MID - Math.cos(t1) * R_VAULT;
        const archY0 = ySpring + Math.sin(t0) * R_VAULT - 0.04;
        const archY1 = ySpring + Math.sin(t1) * R_VAULT - 0.04;
        // 50mm separation between -X and +X faces, and >=20mm clear of ribSpecs[0] (X_BALCONY + 0.045) — zero Z-fighting!
        addGeo(
          'creamGlazedBrick',
          makeSlopedQuad(xb - 0.025, z0, archY0, yCeil2, xb - 0.025, z1, archY1, yCeil2, -1, 0, 0.32, 0.32)
        );
        addGeo(
          'creamGlazedBrick',
          makeSlopedQuad(xb + 0.025, z0, archY0, yCeil2, xb + 0.025, z1, archY1, yCeil2, 1, 0, 0.32, 0.32)
        );
      }
      // If on Floor 1, cap the Floor 2 Balcony ceiling (x = 135.33..139.672) at y2 + 4.19m so looking up over the
      // herringbone balcony parapet from Floor 1 shows the authentic second-floor Guastavino vault (Photos 1 & 2)!
      if (floorId === '1') {
        const gBalCeil = new THREE.PlaneGeometry(X_BALCONY - X_BRIDGE_W + 0.08, Z_SOUTH - Z_NORTH + 0.08, 2, 1);
        gBalCeil.rotateX(Math.PI * 0.5); // normal strictly (0, -1, 0)
        const pBC = gBalCeil.attributes.position;
        const midBX = (X_BRIDGE_W + X_BALCONY) * 0.5;
        for (let i = 0; i < pBC.count; i++) {
          const wx = pBC.getX(i) + midBX;
          const wz = pBC.getZ(i) + Z_MID;
          pBC.setXYZ(i, wx, y2(wx) + 4.19, wz);
        }
        gBalCeil.computeVertexNormals();
        addGeo('guastavinoCeiling', gBalCeil);
        addGeo(
          'guastavinoCeiling',
          makeSlopedQuad(X_BRIDGE_W, Z_NORTH, y1(X_BRIDGE_W) + 4.18, y2(X_BRIDGE_W) + 4.20, X_BRIDGE_W, Z_SOUTH, y1(X_BRIDGE_W) + 4.18, y2(X_BRIDGE_W) + 4.20, 1, 0, 0.32, 0.32)
        );
        for (const [wzSide, inNz] of [[Z_NORTH, 1], [Z_SOUTH, -1]]) {
          addGeo(
            'creamGlazedBrick',
            makeSlopedQuad(X_BRIDGE_W, wzSide, y1(X_BRIDGE_W) + 4.20, y2(X_BRIDGE_W) + 4.19, X_BALCONY, wzSide, y1(X_BALCONY) + 4.20, y2(X_BALCONY) + 4.19, 0, inNz, 0.32, 0.32)
          );
        }
        // Watertight horizontal soffit & floor sill shelves across the BH 161 & BH 160 clear-glass storefront cavities
        // and East Airlock side recesses so ZERO oblique sky rays can ever escape!
        for (const [zA, zB] of [[-7.25, -5.05], [1.30, 2.25]]) {
          const gShelf = new THREE.PlaneGeometry(X_EAST - X_BRIDGE_W + 0.15, zB - zA, 4, 1);
          gShelf.rotateX(Math.PI * 0.5); // downward normal (0, -1, 0)
          const pSh = gShelf.attributes.position;
          const mSX = (X_BRIDGE_W + X_EAST) * 0.5;
          const mSZ = (zA + zB) * 0.5;
          for (let i = 0; i < pSh.count; i++) {
            const wx = pSh.getX(i) + mSX;
            const wz = pSh.getZ(i) + mSZ;
            pSh.setXYZ(i, wx, y1(wx) + 4.21, wz);
          }
          gShelf.computeVertexNormals();
          addGeo('creamGlazedBrick', gShelf);

          // Matching floor bridge tucked strictly below 176's quarry-tile slab (y1 - 0.012 vs y1 + 0.010) to seal recesses without Z-fighting
          const gFloorBridge = new THREE.PlaneGeometry(X_EAST - 139.5, zB - zA + 0.30, 3, 1);
          gFloorBridge.rotateX(-Math.PI * 0.5);
          const pFB = gFloorBridge.attributes.position;
          const fbMidX = (139.5 + X_EAST) * 0.5;
          for (let i = 0; i < pFB.count; i++) {
            const wx = pFB.getX(i) + fbMidX;
            const wz = pFB.getZ(i) + mSZ;
            pFB.setXYZ(i, wx, y1(wx) - 0.012, wz);
          }
          gFloorBridge.computeVertexNormals();
          addGeo('bakerQuarryFloor', gFloorBridge);
        }
        // Seal North & South side walls strictly east of 176's corridor side edges (153.44..X_EAST / 154.03..X_EAST) so zero coplanar overlap!
        addGeo(
          'creamGlazedBrick',
          makeSlopedQuad(153.44, Z_NORTH, y1(153.44), y1(153.44) + 4.21, X_EAST, Z_NORTH, y1(X_EAST), y1(X_EAST) + 4.21, 0, 1, 0.32, 0.32)
        );
        addGeo(
          'creamGlazedBrick',
          makeSlopedQuad(154.03, Z_SOUTH, y1(154.03), y1(154.03) + 4.21, X_EAST, Z_SOUTH, y1(X_EAST), y1(X_EAST) + 4.21, 0, -1, 0.32, 0.32)
        );
      } else if (floorId === '2') {
        // Seal Floor 2 Balcony North/South corner pockets between 275 (z=-5.19..+1.59) and Triumphal Arch (z=-5.69..+1.77)!
        for (const [zA, zB] of [[-5.78, -5.12], [1.52, 1.88]]) {
          const gCap = new THREE.PlaneGeometry(1.05, zB - zA);
          gCap.rotateX(Math.PI * 0.5);
          const pC = gCap.attributes.position;
          for (let i = 0; i < pC.count; i++) {
            const wx = pC.getX(i) + (X_BALCONY - 0.42);
            const wz = pC.getZ(i) + (zA + zB) * 0.5;
            pC.setXYZ(i, wx, y2(wx) + 4.19, wz);
          }
          gCap.computeVertexNormals();
          addGeo('guastavinoCeiling', gCap);
        }
        addGeo('creamGlazedBrick', makeSlopedQuad(X_BALCONY, -5.72, y2(X_BALCONY), y2(X_BALCONY) + 4.20, X_BALCONY, -5.15, y2(X_BALCONY), y2(X_BALCONY) + 4.20, -1, 0, 0.32, 0.32));
        addGeo('creamGlazedBrick', makeSlopedQuad(X_BALCONY, 1.54, y2(X_BALCONY), y2(X_BALCONY) + 4.20, X_BALCONY, 1.80, y2(X_BALCONY), y2(X_BALCONY) + 4.20, -1, 0, 0.32, 0.32));
      }
    }

    // -----------------------------------------------------------------------
    // 2. Molded Limestone Cornices & Watertight Transparent Lunette Cross-Vault Tunnels
    //    Connects Atrium North/South groin openings (wz = -5.69 / +1.77) directly to Floor 2 Rooms 259 & 260!
    // -----------------------------------------------------------------------
    for (const side of [-1, 1]) {
      const wz = side < 0 ? Z_NORTH : Z_SOUTH;
      const inNz = side < 0 ? 1 : -1;
      const zRoom = side < 0 ? ATRIUM_LUNETTE_Z_RM_N : ATRIUM_LUNETTE_Z_RM_S;

      addGeo(
        'creamGlazedBrick',
        makeSlopedQuad(
          X_BALCONY, wz, y1(X_BALCONY) + 4.20, y1(X_BALCONY) + VAULT_SPRING_H,
          X_EAST,    wz, y1(X_EAST) + 4.20,    y1(X_EAST) + VAULT_SPRING_H,
          0, inNz, 0.32, 0.32
        )
      );
      const cornX0 = X_BALCONY + 0.28;
      const cornX1 = X_EAST - 0.20;
      const cornLen = cornX1 - cornX0;
      const cornMidX = (cornX0 + cornX1) * 0.5;
      addGeo(
        'corniceStone',
        makeOrientedBox(cornMidX, y1(cornMidX) + 4.40, wz + inNz * 0.14, cornLen, 0.22, 0.26, 0)
      );
      addGeo(
        'corniceStone',
        makeOrientedBox(cornMidX, y1(cornMidX) + 4.08, wz + inNz * 0.09, cornLen, 0.12, 0.16, 0)
      );

      // Splayed masonry window sill bridging watertightly from Room 259/260 sill (y2 + 0.34) down to Atrium springline (y1 + 4.56)
      {
        const gSill = new THREE.BufferGeometry();
        const pSill = new Float32Array([
          xLunL, y1(xLunL) + VAULT_SPRING_H, wz,
          xLunR, y1(xLunR) + VAULT_SPRING_H, wz,
          xLunR, y2(xLunR) + ATRIUM_LUNETTE_RM_SILL, zRoom,
          xLunL, y2(xLunL) + ATRIUM_LUNETTE_RM_SILL, zRoom,
        ]);
        const nSill = new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]);
        const uvSill = new Float32Array([0, 0, 1.5, 0, 1.5, 0.5, 0, 0.5]);
        gSill.setAttribute('position', new THREE.BufferAttribute(pSill, 3));
        gSill.setAttribute('normal', new THREE.BufferAttribute(nSill, 3));
        gSill.setAttribute('uv', new THREE.BufferAttribute(uvSill, 2));
        gSill.setIndex([0, 1, 2, 0, 2, 3]);
        addGeo('creamGlazedBrickDouble', gSill);
      }

      // 16-segment Guastavino cross-vault intrados (groin <-> wz) + cream-brick arched reveal tunnel (wz <-> zRoom)
      for (let f = 0; f < ATRIUM_LUNETTE_SEGS; f++) {
        const a0 = (f / ATRIUM_LUNETTE_SEGS) * Math.PI;
        const a1 = ((f + 1) / ATRIUM_LUNETTE_SEGS) * Math.PI;
        const xa = lxC - Math.cos(a0) * lRad;
        const xb = lxC - Math.cos(a1) * lRad;
        const tn0 = Math.asin(Math.min(0.98, (ATRIUM_LUNETTE_ATR_RISE / R_VAULT) * Math.sin(a0)));
        const tn1 = Math.asin(Math.min(0.98, (ATRIUM_LUNETTE_ATR_RISE / R_VAULT) * Math.sin(a1)));

        const zg0 = side < 0 ? (Z_MID - Math.cos(tn0) * R_VAULT) : (Z_MID + Math.cos(tn0) * R_VAULT);
        const zg1 = side < 0 ? (Z_MID - Math.cos(tn1) * R_VAULT) : (Z_MID + Math.cos(tn1) * R_VAULT);
        const yaAtr = y1(xa) + VAULT_SPRING_H + ATRIUM_LUNETTE_ATR_RISE * Math.sin(a0);
        const ybAtr = y1(xb) + VAULT_SPRING_H + ATRIUM_LUNETTE_ATR_RISE * Math.sin(a1);
        const yaRm = y2(xa) + ATRIUM_LUNETTE_RM_SILL + ATRIUM_LUNETTE_RM_RISE * Math.sin(a0);
        const ybRm = y2(xb) + ATRIUM_LUNETTE_RM_SILL + ATRIUM_LUNETTE_RM_RISE * Math.sin(a1);
        const am = (a0 + a1) * 0.5;

        // Cross-vault intrados meeting the main barrel vault groin curve vertex-for-vertex!
        const gGroin = new THREE.BufferGeometry();
        const pGroin = new Float32Array([
          xa, yaAtr, zg0,
          xb, ybAtr, zg1,
          xb, ybAtr, wz,
          xa, yaAtr, wz,
        ]);
        const nGroin = new Float32Array([Math.cos(am), -Math.sin(am), 0, Math.cos(am), -Math.sin(am), 0, Math.cos(am), -Math.sin(am), 0, Math.cos(am), -Math.sin(am), 0]);
        const uvGroin = new Float32Array([xa * 0.34, 0, xb * 0.34, 0, xb * 0.34, 0.35, xa * 0.34, 0.35]);
        gGroin.setAttribute('position', new THREE.BufferAttribute(pGroin, 3));
        gGroin.setAttribute('normal', new THREE.BufferAttribute(nGroin, 3));
        gGroin.setAttribute('uv', new THREE.BufferAttribute(uvGroin, 2));
        gGroin.setIndex([0, 1, 2, 0, 2, 3]);
        addGeo('guastavinoDouble', gGroin);

        // Arched masonry window reveal connecting wz cleanly to Room 259/260's wall plane zRoom
        const gRev = new THREE.BufferGeometry();
        const pRev = new Float32Array([
          xa, yaAtr, wz,
          xb, ybAtr, wz,
          xb, ybRm, zRoom,
          xa, yaRm, zRoom,
        ]);
        const nRev = new Float32Array([Math.cos(am), -Math.sin(am), 0, Math.cos(am), -Math.sin(am), 0, Math.cos(am), -Math.sin(am), 0, Math.cos(am), -Math.sin(am), 0]);
        const uvRev = new Float32Array([0, 0, 0.25, 0, 0.25, 0.5, 0, 0.5]);
        gRev.setAttribute('position', new THREE.BufferAttribute(pRev, 3));
        gRev.setAttribute('normal', new THREE.BufferAttribute(nRev, 3));
        gRev.setAttribute('uv', new THREE.BufferAttribute(uvRev, 2));
        gRev.setIndex([0, 1, 2, 0, 2, 3]);
        addGeo('creamGlazedBrickDouble', gRev);
      }
      // Continuous mitered cream-glazed-brick archivolt ring framing the Atrium side of the lunette opening (strictly proud of wz!)
      {
        const zA = Math.min(wz + inNz * 0.010, wz + inNz * 0.095);
        const zB = Math.max(wz + inNz * 0.010, wz + inNz * 0.095);
        addGeo(
          'creamGlazedBrick',
          makeArchRingXY(zA, zB, lxC, (wx) => y1(wx) + VAULT_SPRING_H, lRad + 0.01, ATRIUM_LUNETTE_ATR_RISE + 0.01, 0.14, ATRIUM_LUNETTE_SEGS, 0.34, true)
        );
      }

      // When Floor 1 is active, Floor 2's Rooms 259 & 260 aren't loaded: enclose a warm-lit 2nd-floor room
      // interior shadow-box behind zRoom with identical clear glass & mullions so Floor 1 sightlines up into
      // 259/260 look authentic with zero sky leaks!
      if (floorId === '1') {
        const xBox0 = lxC - lRad - 1.05;
        const xBox1 = lxC + lRad + 1.05;
        const zBack = zRoom - inNz * 2.50;
        const roomInNz = -inNz; // normal facing into the 2nd-floor room shadow-box
        const lzGlass1 = zRoom + roomInNz * 0.008;
        const yCenterBase = y2(lxC) + ATRIUM_LUNETTE_RM_SILL;

        // Seal zRoom spandrels around the 17-gon lunette opening inside the shadow-box
        addGeo('plasterWall', makeSlopedQuad(xBox0, zRoom, y2(xBox0), y2(xBox0) + 4.20, xLunL, zRoom, y2(xLunL), y2(xLunL) + 4.20, 0, roomInNz, 0.26, 0.24));
        addGeo('plasterWall', makeSlopedQuad(xLunR, zRoom, y2(xLunR), y2(xLunR) + 4.20, xBox1, zRoom, y2(xBox1), y2(xBox1) + 4.20, 0, roomInNz, 0.26, 0.24));
        addGeo('plasterWall', makeSlopedQuad(xLunL, zRoom, y2(xLunL), y2(xLunL) + ATRIUM_LUNETTE_RM_SILL, xLunR, zRoom, y2(xLunR), y2(xLunR) + ATRIUM_LUNETTE_RM_SILL, 0, roomInNz, 0.26, 0.24));

        for (let f = 0; f < ATRIUM_LUNETTE_SEGS; f++) {
          const a0 = (f / ATRIUM_LUNETTE_SEGS) * Math.PI;
          const a1 = ((f + 1) / ATRIUM_LUNETTE_SEGS) * Math.PI;
          const xa = lxC - Math.cos(a0) * lRad;
          const xb = lxC - Math.cos(a1) * lRad;
          const yBotA = y2(xa) + ATRIUM_LUNETTE_RM_SILL + ATRIUM_LUNETTE_RM_RISE * Math.sin(a0);
          const yBotB = y2(xb) + ATRIUM_LUNETTE_RM_SILL + ATRIUM_LUNETTE_RM_RISE * Math.sin(a1);
          addGeo('plasterWall', makeSlopedQuad(xa, zRoom, yBotA, y2(xa) + 4.20, xb, zRoom, yBotB, y2(xb) + 4.20, 0, roomInNz, 0.26, 0.24));

          const gFan = new THREE.BufferGeometry();
          const pFan = new Float32Array([lxC, yCenterBase, lzGlass1, xa, yBotA, lzGlass1, xb, yBotB, lzGlass1]);
          const nFan = new Float32Array([0, 0, inNz, 0, 0, inNz, 0, 0, inNz]);
          const uvFan = new Float32Array([0.5, 0, 0, 1, 1, 1]);
          gFan.setAttribute('position', new THREE.BufferAttribute(pFan, 3));
          gFan.setAttribute('normal', new THREE.BufferAttribute(nFan, 3));
          gFan.setAttribute('uv', new THREE.BufferAttribute(uvFan, 2));
          gFan.setIndex(inNz > 0 ? [0, 1, 2] : [0, 2, 1]);
          addGeo('storefrontGlass', gFan);
        }
        addGeo('woodTrim', makeOrientedBox(lxC, yCenterBase - 0.03, zRoom, lRad * 2.08, 0.07, 0.10, 0));
        for (const mxOff of [-1.25, -0.42, 0.42, 1.25]) {
          const mh = Math.sqrt(Math.max(0.04, 1 - (mxOff / lRad) ** 2)) * ATRIUM_LUNETTE_RM_RISE;
          addGeo('darkBronzeMullion', makeOrientedBox(lxC + mxOff, y2(lxC + mxOff) + ATRIUM_LUNETTE_RM_SILL + mh * 0.5, lzGlass1, 0.05, mh, 0.045, 0));
        }
        addGeo('darkBronzeMullion', makeOrientedBox(lxC, yCenterBase + 0.88, lzGlass1, lRad * 1.82, 0.045, 0.045, 0));

        // Back wall, side walls, parquet floor, plaster ceiling & warm interior ceiling globe inside 259/260 alcove!
        addGeo('plasterWall', makeSlopedQuad(xBox0, zBack, y2(xBox0) - 0.05, y2(xBox0) + 4.25, xBox1, zBack, y2(xBox1) - 0.05, y2(xBox1) + 4.25, 0, inNz, 0.26, 0.24));
        addGeo('plasterWall', makeSlopedQuad(xBox0, zRoom, y2(xBox0) - 0.05, y2(xBox0) + 4.25, xBox0, zBack, y2(xBox0) - 0.05, y2(xBox0) + 4.25, 1, 0, 0.26, 0.24));
        addGeo('plasterWall', makeSlopedQuad(xBox1, zRoom, y2(xBox1) - 0.05, y2(xBox1) + 4.25, xBox1, zBack, y2(xBox1) - 0.05, y2(xBox1) + 4.25, -1, 0, 0.26, 0.24));

        const gBoxCeil = new THREE.PlaneGeometry(xBox1 - xBox0 + 0.10, Math.abs(zBack - zRoom) + 0.10, 2, 1);
        gBoxCeil.rotateX(Math.PI * 0.5);
        const pBC2 = gBoxCeil.attributes.position;
        for (let i = 0; i < pBC2.count; i++) {
          const wx = pBC2.getX(i) + lxC;
          const wz2 = pBC2.getZ(i) + (zRoom + zBack) * 0.5;
          pBC2.setXYZ(i, wx, y2(wx) + 4.20, wz2);
        }
        gBoxCeil.computeVertexNormals();
        addGeo('roomCeiling', gBoxCeil);

        const gBoxFlr = new THREE.PlaneGeometry(xBox1 - xBox0 + 0.10, Math.abs(zBack - zRoom) + 0.10, 2, 1);
        gBoxFlr.rotateX(-Math.PI * 0.5);
        const pBF2 = gBoxFlr.attributes.position;
        for (let i = 0; i < pBF2.count; i++) {
          const wx = pBF2.getX(i) + lxC;
          const wz2 = pBF2.getZ(i) + (zRoom + zBack) * 0.5;
          pBF2.setXYZ(i, wx, y2(wx), wz2);
        }
        gBoxFlr.computeVertexNormals();
        addGeo('parquetFloor', gBoxFlr);

        const globe2 = new THREE.SphereGeometry(0.16, 12, 10);
        globe2.translate(lxC, y2(lxC) + 3.72, (zRoom + zBack) * 0.5);
        addGeo('milkGlassGlobe', globe2);
      }
    }

    // -----------------------------------------------------------------------
    // 3. Zero-Flicker Floor 2 Balcony Bridge Soffit & True-Recessed Herringbone Parapet
    //    Partitioned into strictly disjoint FrontSide bands so NO two surfaces share a plane!
    // -----------------------------------------------------------------------
    const archSpanHalf = R_VAULT - 0.42; // 3.31m clear arch span
    const archRise = 0.52;               // rises from y1 + 3.62m at springing to y1 + 4.14m at crown!
    const archSpringH = 3.62;

    const zStations = [Z_NORTH];
    const segN = 16;
    for (let s = 0; s <= segN; s++) {
      zStations.push(Z_MID + (-1 + (2 * s) / segN) * archSpanHalf);
    }
    zStations.push(Z_SOUTH);

    const soffitHAtZ = (z) => {
      const u = (z - Z_MID) / archSpanHalf;
      if (Math.abs(u) >= 1) return archSpringH;
      return archSpringH + (1 - u * u) * archRise;
    };

    for (let i = 0; i + 1 < zStations.length; i++) {
      const za = zStations[i];
      const zb = zStations[i + 1];
      if (zb - za < 1e-4) continue;
      const ha = soffitHAtZ(za);
      const hb = soffitHAtZ(zb);

      // Underside soffit quad from X_BRIDGE_W to X_BALCONY (normal strictly -Y)
      const gSof = new THREE.BufferGeometry();
      const posS = new Float32Array([
        X_BRIDGE_W, y1(X_BRIDGE_W) + ha, za,
        X_BALCONY,  y1(X_BALCONY) + ha,  za,
        X_BALCONY,  y1(X_BALCONY) + hb,  zb,
        X_BRIDGE_W, y1(X_BRIDGE_W) + hb,  zb,
      ]);
      const nrmS = new Float32Array([0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0]);
      const uvS = new Float32Array([0, (za - Z_NORTH) * 0.34, 1.48, (za - Z_NORTH) * 0.34, 1.48, (zb - Z_NORTH) * 0.34, 0, (zb - Z_NORTH) * 0.34]);
      gSof.setAttribute('position', new THREE.BufferAttribute(posS, 3));
      gSof.setAttribute('normal', new THREE.BufferAttribute(nrmS, 3));
      gSof.setAttribute('uv', new THREE.BufferAttribute(uvS, 2));
      gSof.setIndex([0, 2, 1, 0, 3, 2]);
      addGeo('guastavinoCeiling', gSof);

      // West arch spandrel at X_BRIDGE_W sealing soffit up to Floor 1's 4.20m ceiling (BOTH -X and +X faces!)
      addGeo(
        'creamGlazedBrick',
        makeSlopedQuad(
          X_BRIDGE_W - 0.005, za, y1(X_BRIDGE_W) + ha - 0.02, y1(X_BRIDGE_W) + 4.24,
          X_BRIDGE_W - 0.005, zb, y1(X_BRIDGE_W) + hb - 0.02, y1(X_BRIDGE_W) + 4.24,
          -1, 0, 0.35, 0.35
        )
      );
      addGeo(
        'creamGlazedBrick',
        makeSlopedQuad(
          X_BRIDGE_W + 0.005, za, y1(X_BRIDGE_W) + ha - 0.02, y1(X_BRIDGE_W) + 4.24,
          X_BRIDGE_W + 0.005, zb, y1(X_BRIDGE_W) + hb - 0.02, y1(X_BRIDGE_W) + 4.24,
          1, 0, 0.35, 0.35
        )
      );

      // East lower arch spandrel at X_BALCONY rising from ha/hb strictly up to y2(X_BALCONY) (normal +X)
      addGeo(
        'creamGlazedBrick',
        makeSlopedQuad(
          X_BALCONY, za, y1(X_BALCONY) + ha, y2(X_BALCONY),
          X_BALCONY, zb, y1(X_BALCONY) + hb, y2(X_BALCONY),
          1, 0, 0.35, 0.35
        )
      );
    }

    // Waist-high Balcony Parapet (y2 .. y2 + 1.02m, z = -5.54 .. +1.56 — clears 259 & 260 doorways completely!)
    {
      const yB = y2(X_BALCONY);
      const xEastFace = X_BALCONY;          // 139.672 (East face, normal +X)
      const xPanelFace = X_BALCONY - 0.035; // 139.637 (True 35mm recessed Herringbone panel, normal +X — ZERO Z-fighting!)
      const xWestFace = X_BALCONY - 0.23;   // 139.442 (Floor 2 walkway inner face, normal -X)
      const zParN = -5.54;
      const zParS = 1.56;
      const zPanN = -4.82;
      const zPanS = 0.90;
      const hBot = 0.18;
      const hTop = 0.88;
      const hPar = 1.02;

      // East Face border frame (4 non-overlapping cream-brick quads around the recessed herringbone panel!)
      addGeo('creamGlazedBrick', makeSlopedQuad(xEastFace, Z_NORTH, yB, yB + hBot, xEastFace, Z_SOUTH, yB, yB + hBot, 1, 0, 0.35, 0.35));
      addGeo('creamGlazedBrick', makeSlopedQuad(xEastFace, Z_NORTH, yB + hTop, yB + hPar, xEastFace, Z_SOUTH, yB + hTop, yB + hPar, 1, 0, 0.35, 0.35));
      addGeo('creamGlazedBrick', makeSlopedQuad(xEastFace, Z_NORTH, yB + hBot, yB + hTop, xEastFace, zPanN, yB + hBot, yB + hTop, 1, 0, 0.35, 0.35));
      addGeo('creamGlazedBrick', makeSlopedQuad(xEastFace, zPanS, yB + hBot, yB + hTop, xEastFace, Z_SOUTH, yB + hBot, yB + hTop, 1, 0, 0.35, 0.35));

      // True 35mm Recessed Herringbone Terracotta Panel + side reveal returns (Photos 1 & 2!)
      addGeo('guastavinoCeiling', makeSlopedQuad(xPanelFace, zPanN, yB + hBot, yB + hTop, xPanelFace, zPanS, yB + hBot, yB + hTop, 1, 0, 0.42, 0.42));
      addGeo('creamGlazedBrick', makeSlopedQuad(xPanelFace, zPanN, yB + hBot, yB + hTop, xEastFace, zPanN, yB + hBot, yB + hTop, 0, 1, 0.35, 0.35));
      addGeo('creamGlazedBrick', makeSlopedQuad(xPanelFace, zPanS, yB + hBot, yB + hTop, xEastFace, zPanS, yB + hBot, yB + hTop, 0, -1, 0.35, 0.35));

      // Floor 2 West Inner Face (facing Floor 2 walker) + North/South jamb endcaps
      const yBW = y2(xWestFace);
      addGeo('creamGlazedBrick', makeSlopedQuad(xWestFace, zParN, yBW, yBW + hPar, xWestFace, zParS, yBW, yBW + hPar, -1, 0, 0.35, 0.35));
      addGeo('creamGlazedBrick', makeSlopedQuad(xWestFace, zParN, yBW, yBW + hPar, xEastFace, zParN, yB, yB + hPar, 0, -1, 0.35, 0.35));
      addGeo('creamGlazedBrick', makeSlopedQuad(xWestFace, zParS, yBW, yBW + hPar, xEastFace, zParS, yB, yB + hPar, 0, 1, 0.35, 0.35));

      // Dark limestone/bronze coping rail sitting strictly ABOVE y2 + 1.02m (y2 + 1.02 .. y2 + 1.09m)
      addGeo(
        'darkBronzeMullion',
        makeOrientedBox((xWestFace + xEastFace) * 0.5, yB + hPar + 0.036, (zParN + zParS) * 0.5, (xEastFace - xWestFace) + 0.06, 0.07, (zParS - zParN) + 0.06, 0)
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
        'creamGlazedBrick',
        makeSlopedQuad(xPortal, za, yEast1, yEast1 + VAULT_SPRING_H + R_VAULT, xPortal, zb, yEast1, yEast1 + VAULT_SPRING_H + R_VAULT, -1, 0, 0.32, 0.32)
      );
    }
    // Semicircular arch spandrel between the 3.22m window arch and the 3.73m Guastavino vault above!
    for (let a = 0; a < 24; a++) {
      const th0 = (a / 24) * Math.PI;
      const th1 = ((a + 1) / 24) * Math.PI;
      const za = pZMid - Math.cos(th0) * pHalfW;
      const zb = pZMid - Math.cos(th1) * pHalfW;
      const winYa = yEast1 + pSpringH + Math.sin(th0) * pHalfW;
      const winYb = yEast1 + pSpringH + Math.sin(th1) * pHalfW;
      const vltYa = yEast1 + VAULT_SPRING_H + Math.sqrt(Math.max(0, R_VAULT * R_VAULT - (za - Z_MID) ** 2));
      const vltYb = yEast1 + VAULT_SPRING_H + Math.sqrt(Math.max(0, R_VAULT * R_VAULT - (zb - Z_MID) ** 2));
      addGeo(
        'creamGlazedBrick',
        makeSlopedQuad(xPortal, za, winYa, Math.max(winYa + 0.15, vltYa + 0.08), xPortal, zb, winYb, Math.max(winYb + 0.15, vltYb + 0.08), -1, 0, 0.32, 0.32)
      );

      // Transparent starship viewport fanlight wedge (DoubleSide windowGlass at xPortal + 0.06 — visible cleanly from both inside & outside!)
      const gWin = new THREE.BufferGeometry();
      const pWin = new Float32Array([
        xPortal + 0.06, yEast1 + pSpringH - 0.04, pZMid,
        xPortal + 0.06, yEast1 + pSpringH + Math.sin(th0) * (pHalfW + 0.04), pZMid - Math.cos(th0) * (pHalfW + 0.04),
        xPortal + 0.06, yEast1 + pSpringH + Math.sin(th1) * (pHalfW + 0.04), pZMid - Math.cos(th1) * (pHalfW + 0.04),
      ]);
      const nWin = new Float32Array([-1, 0, 0, -1, 0, 0, -1, 0, 0]);
      const uvWin = new Float32Array([0.5, 0, 0, 1, 1, 1]);
      gWin.setAttribute('position', new THREE.BufferAttribute(pWin, 3));
      gWin.setAttribute('normal', new THREE.BufferAttribute(nWin, 3));
      gWin.setAttribute('uv', new THREE.BufferAttribute(uvWin, 2));
      gWin.setIndex([0, 1, 2]);
      addGeo('windowGlass', gWin);
    }
    // Outer & concentric inner dark-bronze fanlight arch rings — continuous mitered rings (Tier 1: x = xPortal - 0.075 .. xPortal + 0.045)
    for (const radMul of [1.0, 0.58]) {
      const rM = pHalfW * radMul;
      addGeo(
        'darkBronzeMullion',
        makeArchRingYZ(xPortal - 0.075, xPortal + 0.045, yEast1 + pSpringH, pZMid, rM - 0.042, rM + 0.042, 0, Math.PI, 28, 0.4, true)
      );
    }
    // Lower rectangular glass pane below fanlight springing (yEast1 .. yEast1 + pSpringH, DoubleSide at xPortal + 0.06)
    addGeo(
      'windowGlass',
      makeSlopedQuad(xPortal + 0.06, pZMid - pHalfW, yEast1, yEast1 + pSpringH, xPortal + 0.06, pZMid + pHalfW, yEast1, yEast1 + pSpringH, -1, 0, 1, 1)
    );
    // Staggered dark-bronze curtain-wall mullions & radial fanlight spokes (distinct X tiers -> zero coplanar intersection flicker!)
    // Tier 2 (Vertical mullions: x = xPortal - 0.090 .. xPortal + 0.050, inset 5cm from brick jambs)
    for (const zOff of [-pHalfW + 0.05, -1.82, 1.82, pHalfW - 0.05]) {
      const topH = pSpringH + Math.sqrt(Math.max(0, pHalfW * pHalfW - zOff * zOff)) - 0.03;
      addGeo('darkBronzeMullion', makeOrientedBox(xPortal - 0.020, yEast1 + topH * 0.5, pZMid + zOff, 0.140, topH, 0.085, 0));
    }
    // Tier 3 (Horizontal transoms: x = xPortal - 0.102 .. xPortal + 0.056)
    for (const hBar of [2.98, pSpringH]) {
      addGeo('darkBronzeMullion', makeOrientedBox(xPortal - 0.023, yEast1 + hBar, pZMid, 0.158, 0.085, pHalfW * 2 - 0.04, 0));
    }
    // Tier 4 (Radial fanlight spokes: exact radial angle Math.PI + ang, x = xPortal - 0.060 .. xPortal + 0.030)
    for (const ang of [0.22, 0.45, 0.70, 0.95, 2.19, 2.44, 2.69, 2.92]) {
      const spoke = new THREE.BoxGeometry(0.090, 0.05, pHalfW * 0.40);
      spoke.rotateX(Math.PI + ang);
      spoke.translate(xPortal - 0.015, yEast1 + pSpringH + Math.sin(ang) * pHalfW * 0.79, pZMid - Math.cos(ang) * pHalfW * 0.79);
      addGeo('darkBronzeMullion', spoke);
    }

    // Recessed Dark-Bronze & Glass Airlock Vestibule Box (x = 153.37..154.85, z = -3.51..0.12, H = 3.02m, Photo 5!)
    const vX0 = 153.37, vX1 = xPortal;
    const vZ0 = -3.51, vZ1 = 0.12, vZM = (vZ0 + vZ1) * 0.5, vW = vZ1 - vZ0;
    const vH = 3.02;
    addGeo('darkBronzeMullion', makeOrientedBox((vX0 + vX1) * 0.5, yEast1 + vH, vZM, vX1 - vX0 + 0.12, 0.12, vW + 0.12, 0));
    addGeo('storefrontGlass', makeSlopedQuad(vX0, vZ0, yEast1 + 0.25, yEast1 + vH, vX0, vZ1, yEast1 + 0.25, yEast1 + vH, -1, 0, 1, 1));
    for (const vzSide of [vZ0, vZ1]) {
      addGeo('storefrontGlass', makeSlopedQuad(vX0, vzSide, yEast1 + 0.25, yEast1 + vH, vX1, vzSide, yEast1 + 0.25, yEast1 + vH, 0, vzSide < vZM ? -1 : 1, 1, 1));
      addGeo('darkBronzeMullion', makeOrientedBox((vX0 + vX1) * 0.5, yEast1 + vH * 0.5, vzSide, 0.08, vH, 0.08, 0));
    }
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
      // Render the Floor 1 Baker Entrance Foyer below the balcony AND extend under the Floor 2 Balcony arch
      // (x = 131.5 .. X_EAST) so diagonal sightlines from Rooms 259 & 260 looking down-and-west under the
      // balcony soffit see the Floor 1 main corridor cleanly with zero sky leaks!
      const X_LOOK_W = 131.5;
      const fMidX = (X_BRIDGE_W + X_EAST) * 0.5;
      const gFl1 = new THREE.PlaneGeometry(X_EAST - X_BRIDGE_W, Z_SOUTH - Z_NORTH + 0.4, 6, 1);
      gFl1.rotateX(-Math.PI * 0.5);
      const pFl1 = gFl1.attributes.position;
      for (let i = 0; i < pFl1.count; i++) {
        const wx = pFl1.getX(i) + fMidX;
        const wz = pFl1.getZ(i) + Z_MID;
        pFl1.setXYZ(i, wx, y1(wx), wz);
      }
      gFl1.computeVertexNormals();
      addGeo('bakerQuarryFloor', gFl1);

      // Terrazzo spine continuation + Guastavino ceiling & receding west bulkhead west of X_BRIDGE_W (skip on Floor 2 where ExteriorShell_1 already renders x < 135.33!)
      const spineStartX = floorId === '2' ? X_BRIDGE_W : X_LOOK_W;
      if (floorId !== '2') {
        const spMidX = (X_LOOK_W + X_BRIDGE_W) * 0.5;
        const gSpFlr = new THREE.PlaneGeometry(X_BRIDGE_W - X_LOOK_W + 0.06, Z_SOUTH - Z_NORTH + 0.4, 2, 1);
        gSpFlr.rotateX(-Math.PI * 0.5);
        const pSpF = gSpFlr.attributes.position;
        for (let i = 0; i < pSpF.count; i++) {
          const wx = pSpF.getX(i) + spMidX;
          const wz = pSpF.getZ(i) + Z_MID;
          pSpF.setXYZ(i, wx, y1(wx), wz);
        }
        gSpFlr.computeVertexNormals();
        addGeo('terrazzoFloor', gSpFlr);

        const gSpCeil = new THREE.PlaneGeometry(X_BRIDGE_W - X_LOOK_W + 0.08, Z_SOUTH - Z_NORTH + 0.4, 2, 1);
        gSpCeil.rotateX(Math.PI * 0.5);
        const pSpC = gSpCeil.attributes.position;
        for (let i = 0; i < pSpC.count; i++) {
          const wx = pSpC.getX(i) + spMidX;
          const wz = pSpC.getZ(i) + Z_MID;
          pSpC.setXYZ(i, wx, y1(wx) + 4.22, wz);
        }
        gSpCeil.computeVertexNormals();
        addGeo('guastavinoCeiling', gSpCeil);

        addGeo(
          'plasterWall',
          makeSlopedQuad(X_LOOK_W, Z_NORTH - 0.15, y1(X_LOOK_W) - 0.05, y1(X_LOOK_W) + 4.26, X_LOOK_W, Z_SOUTH + 0.15, y1(X_LOOK_W) - 0.05, y1(X_LOOK_W) + 4.26, 1, 0, 0.26, 0.24)
        );
      }

      // Lower North & South glazed-brick piers (y1 .. y1 + 4.20m) + glowing BH 161 (Philosophy) & BH 160 (Advising) storefronts!
      // Stepped +38 mm inward along the Atrium wall line so it never Z-fights ExteriorShell_1 at z = 1.755!
      for (const side of [-1, 1]) {
        const wz = side < 0 ? Z_NORTH : Z_SOUTH;
        const inNz = side < 0 ? 1 : -1;
        const wzLiner = wz + inNz * 0.038;
        for (const [xa, xb] of [[spineStartX, 144.45], [149.65, X_EAST]]) {
          const zUse = xa < 144.5 ? wzLiner : wz;
          addGeo(
            'creamGlazedBrick',
            makeSlopedQuad(xa, zUse, y1(xa), y1(xa) + 4.20, xb, zUse, y1(xb), y1(xb) + 4.20, 0, inNz, 0.32, 0.32)
          );
        }
        addGeo(
          'creamGlazedBrick',
          makeSlopedQuad(144.45, wz, y1(144.45) + 3.88, y1(144.45) + 4.20, 149.65, wz, y1(149.65) + 3.88, y1(149.65) + 4.20, 0, inNz, 0.32, 0.32)
        );
        const backZ = wz - inNz * 1.32;
        addGeo(
          'lunetteGlowGlass',
          makeSlopedQuad(144.40, backZ, y1(144.40) + 0.035, y1(144.40) + 3.92, 149.70, backZ, y1(149.70) + 0.035, y1(149.70) + 3.92, 0, inNz, 1, 1)
        );
        // Side & ceiling shadow-box returns on the Floor 1 storefront alcoves so diagonal Balcony sightlines are 100% enclosed!
        addGeo(
          'creamGlazedBrick',
          makeSlopedQuad(144.42, wz, y1(144.42) + 0.035, y1(144.42) + 3.92, 144.42, backZ, y1(144.42) + 0.035, y1(144.42) + 3.92, 1, 0, 0.32, 0.32)
        );
        addGeo(
          'creamGlazedBrick',
          makeSlopedQuad(149.68, wz, y1(149.68) + 0.035, y1(149.68) + 3.92, 149.68, backZ, y1(149.68) + 0.035, y1(149.68) + 3.92, -1, 0, 0.32, 0.32)
        );
        addGeo(
          'roomCeiling',
          makeOrientedBox(147.05, y1(147.05) + 3.91, (wz + backZ) * 0.5, 5.36, 0.06, 1.38, 0)
        );
        addGeo(
          'parquetFloor',
          makeOrientedBox(147.05, y1(147.05) + 0.042, (wz + backZ) * 0.5, 5.36, 0.02, 1.38, 0)
        );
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

    // Charcoal Entrance Carpet Runner down the center of the quarry-tile foyer + storefront mats (sloped 18mm proud of 176's slab!)
    {
      const rX0 = 139.85, rX1 = 153.20;
      const rMidX = (rX0 + rX1) * 0.5;
      const gRun = new THREE.PlaneGeometry(rX1 - rX0, 1.88, 5, 1);
      gRun.rotateX(-Math.PI * 0.5);
      const pR = gRun.attributes.position;
      for (let i = 0; i < pR.count; i++) {
        const wx = pR.getX(i) + rMidX;
        const wz = pR.getZ(i) + pZMid;
        pR.setXYZ(i, wx, y1(wx) + 0.028, wz);
      }
      gRun.computeVertexNormals();
      addGeo('entranceMatRunner', gRun);

      for (const mz of [-4.72, 0.55]) {
        const gMat = new THREE.PlaneGeometry(2.55, 1.15, 2, 1);
        gMat.rotateX(-Math.PI * 0.5);
        const pM = gMat.attributes.position;
        for (let i = 0; i < pM.count; i++) {
          const wx = pM.getX(i) + 147.05;
          const wz = pM.getZ(i) + mz;
          pM.setXYZ(i, wx, y1(wx) + 0.028, wz);
        }
        gMat.computeVertexNormals();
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

    // Marianna Brown Dietrich Gold/Bronze Plaque (east half of north pier, x = 152.84) &
    // Bas-Relief Plaque (east south pier edge 205, x = 153.02) — zero overlap with Directory & Chalkboard!
    {
      const mp = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.96), this._getMariannaPlaqueMat());
      mp.position.set(152.84, y1(152.84) + 1.66, Z_NORTH + 0.035);
      group.add(mp);

      addGeo('darkBronzeMullion', makeOrientedBox(153.02, y1(153.02) + 1.66, 1.695, 0.72, 0.94, 0.045, -0.035));
      addGeo('brassTrim', makeOrientedBox(153.02, y1(153.02) + 1.72, 1.665, 0.32, 0.40, 0.02, -0.035));
    }

    // Oak 3-Shelf "The Tartan" Newspaper Stand, Waiting Benches & Dark-Framed Glass Display Cases (Photos 1–5!)
    {
      // Wooden Tartan newspaper stand on the bare pier just west of Advising (x = 143.92, z = +1.48)
      const tx = 143.92, tz = 1.48, ty = y1(tx);
      addGeo('woodTrim', makeOrientedBox(tx, ty + 0.48, tz, 0.48, 0.96, 0.34, 0));
      for (const sh of [0.26, 0.54, 0.80]) {
        addGeo('brassTrim', makeOrientedBox(tx, ty + sh, tz - 0.02, 0.42, 0.025, 0.28, 0));
      }

      // Waiting benches positioned cleanly clear of the South Foyer Chalkboard (x = 153.02 on south east pier!)
      for (const [bx, bz] of [[152.10, Z_NORTH + 0.34], [153.02, 1.38], [142.35, Z_NORTH + 0.34], [142.35, Z_SOUTH - 0.34]]) {
        const by = y1(bx);
        addGeo('woodTrim', makeOrientedBox(bx, by + 0.44, bz, 1.48, 0.055, 0.46, 0));
        for (const lxOff of [-0.58, 0.58]) {
          addGeo('darkBronzeMullion', makeOrientedBox(bx + lxOff, by + 0.22, bz, 0.07, 0.42, 0.40, 0));
        }
      }

      // Dark-framed wall display cases on the west glazed-brick piers (north & south)
      // On Floor 1, Room 176's south west-pier brick wall is recessed at z = 2.30 (edge 232), so mount flush there!
      const southCaseZ = floorId === '1' ? 2.25 : Z_SOUTH - 0.05;
      for (const [cx, cz, cnz] of [[142.55, Z_NORTH + 0.05, 1], [142.55, southCaseZ, -1]]) {
        const cy = y1(cx) + 1.62;
        addGeo('darkBronzeMullion', makeOrientedBox(cx, cy, cz, 1.56, 1.08, 0.09, 0));
        addGeo('corkBoard', makeOrientedBox(cx, cy, cz + cnz * 0.035, 1.42, 0.94, 0.03, 0));
        addGeo('storefrontGlass', makeOrientedBox(cx, cy, cz + cnz * 0.055, 1.46, 0.98, 0.01, 0));
      }

      // Warm Tiffany-style amber desk lamp & crimson club armchairs visible inside BH 161 Philosophy (Photo 1 & 3!)
      const armZ = floorId === '1' ? -7.65 : -6.65;
      const px = 148.95, pz = armZ - 0.15, py = y1(px);
      addGeo('woodTrim', makeOrientedBox(px, py + 0.38, pz, 0.80, 0.76, 0.52, 0));
      addGeo('brassTrim', makeOrientedBox(px, py + 0.92, pz, 0.04, 0.32, 0.04, 0));
      const shade = new THREE.ConeGeometry(0.22, 0.18, 12);
      shade.translate(px, py + 1.10, pz);
      addGeo('milkGlassGlobe', shade);
      for (const [ax, az] of [[148.95, armZ + 0.45], [145.05, armZ]]) {
        addGeo('auditoriumWall', makeOrientedBox(ax, y1(ax) + 0.36, az, 0.72, 0.68, 0.70, 0));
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
      // Never carve holes in exterior or exposed courtyard perimeter walls!
      if (c.isExt) {
        if (Math.hypot(c.x2 - c.x1, c.z2 - c.z1) > 0.02) out.push(c);
        continue;
      }
      const cMinX = Math.min(c.x1, c.x2);
      const cMaxX = Math.max(c.x1, c.x2);
      const cMinZ = Math.min(c.z1, c.z2);
      const cMaxZ = Math.max(c.z1, c.z2);
      let segs = [c];
      for (let i = 0; i < doorPassages.length; i++) {
        const p = doorPassages[i];
        const r = p.hw + p.hd + 0.2;
        if (cMaxX < p.x - r || cMinX > p.x + r || cMaxZ < p.z - r || cMinZ > p.z + r) continue;
        const next = [];
        for (let s = 0; s < segs.length; s++) {
          const pieces = this._clipSegOutsideBox(segs[s], p, p.hw, p.hd);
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

    // Seal the left & right side jambs of every doorway tunnel across inter-room wall cavities
    // so players can NEVER turn sideways inside a doorway threshold and walk through hollow wall space!
    const jambDedup = new Set();
    for (let i = 0; i < doorPassages.length; i++) {
      const p = doorPassages[i];
      const halfDepth = Math.max(0.14, (p.halfCav || 0.12) + 0.08);
      for (const side of [-1, 1]) {
        const jx = p.x + p.dx * (side * p.hw);
        const jz = p.z + p.dz * (side * p.hw);
        const dKey = `${Math.round(jx * 12)}_${Math.round(jz * 12)}`;
        if (jambDedup.has(dKey)) continue;
        jambDedup.add(dKey);
        let jSegs = [
          {
            x1: jx - p.nx * halfDepth,
            z1: jz - p.nz * halfDepth,
            x2: jx + p.nx * halfDepth,
            z2: jz + p.nz * halfDepth,
            nx: -side * p.dx,
            nz: -side * p.dz,
            isExt: false,
          },
        ];
        // Clip against overlapping sibling passages (e.g., wide seamless multi-panel spans) so wide openings stay clear
        for (let j = 0; j < doorPassages.length; j++) {
          if (j === i) continue;
          const q = doorPassages[j];
          if (Math.hypot(q.x - p.x, q.z - p.z) < 0.18 && Math.abs(q.hw - p.hw) < 0.12) continue;
          const next = [];
          for (let s = 0; s < jSegs.length; s++) {
            const pieces = this._clipSegOutsideBox(jSegs[s], q, Math.max(0.05, q.hw - 0.03), q.hd);
            for (let k = 0; k < pieces.length; k++) next.push(pieces[k]);
          }
          jSegs = next;
          if (jSegs.length === 0) break;
        }
        for (const sg of jSegs) {
          if (Math.hypot(sg.x2 - sg.x1, sg.z2 - sg.z1) > 0.02) out.push(sg);
        }
      }
    }
    return out;
  }

  _normalizeDeptName(dept, spaceType = '') {
    if (!dept) return '';
    const dl = dept.toLowerCase();
    if (dl.includes('pghbusiness')) return 'Business Administration';
    if (dl.includes('enrollment') && (spaceType === 'classroom' || spaceType === 'auditorium')) return 'Classroom';
    return dept.trim();
  }

  _isSignableRoom(r) {
    if (!r) return false;
    if (r.spaceType === 'restroom' || r.spaceType === 'food') return true;
    if (['corridor', 'stairway', 'utility', 'mechanical', 'telecom'].includes(r.spaceType)) {
      return false;
    }
    const d = this._normalizeDeptName(r.dept, r.spaceType);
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
    const involvesRestroom = (roomA && roomA.spaceType === 'restroom') || (roomB && roomB.spaceType === 'restroom');
    if (halfW < (involvesRestroom ? 0.38 : 0.44)) return null;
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

    // Deterministic hash so signs appear occasionally (~28% of hallway doors, ~45% on labs/classrooms/lounges, 100% on restrooms)
    const keyStr = `${floorId}:${dKey}:${target.id}`;
    let h = 2166136261 >>> 0;
    for (let i = 0; i < keyStr.length; i++) {
      h ^= keyStr.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    const normTargetDept = this._normalizeDeptName(target.dept, target.spaceType);
    const isGeneralClassroom = normTargetDept === 'Classroom';
    const isSpecialAmenity = target.spaceType === 'restroom' || target.spaceType === 'food';
    const isFeaturedSpace = ['classroom', 'auditorium', 'lab', 'conference', 'lounge', 'meeting'].includes(target.spaceType);
    const threshold = target.spaceType === 'restroom' || target.id === '255A'
      ? 100
      : (isSpecialAmenity ? 90 : (isGeneralClassroom ? (fromCorridor ? 80 : 35) : (fromCorridor ? (isFeaturedSpace ? 56 : 36) : 12)));
    if ((h % 100) >= threshold) return null;

    const dept = target.spaceType === 'restroom'
      ? 'Public Rest Room'
      : (target.spaceType === 'food'
          ? 'Food Facility'
          : (isGeneralClassroom && target.spaceType === 'auditorium' ? 'Lecture Auditorium' : normTargetDept));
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
    const subtitle = target.is219Suite
      ? 'SUITE 219 OBSERVATORY'
      : (isGeneralClassroom && target.spaceType === 'auditorium' ? 'UNIVERSITY CLASSROOM' : (roleMap[target.spaceType] || 'DEPARTMENT SUITE'));
    return { header, dept, subtitle };
  }

  _getDoorSignMaterial({ header, dept, subtitle }) {
    const cacheKey = `${header}|${dept}|${subtitle}`;
    if (this.doorSignMatCache.has(cacheKey)) {
      return this.doorSignMatCache.get(cacheKey);
    }

    const W = 512;
    const H = 224;
    const isSafari =
      typeof navigator !== 'undefined' &&
      /safari/i.test(navigator.userAgent || '') &&
      !/chrome|chromium|crios|fxios|edgios|android/i.test(navigator.userAgent || '');
    const lowMem =
      typeof window !== 'undefined' &&
      (isSafari ||
        (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
        Math.min(window.innerWidth || 1024, window.innerHeight || 768) <= 520);
    const scale = lowMem ? 0.375 : 0.5;
    const c = document.createElement('canvas');
    c.width = Math.round(W * scale);
    c.height = Math.round(H * scale);
    const ctx = c.getContext('2d');
    ctx.scale(scale, scale);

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
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    this.doorSignMatCache.set(cacheKey, mat);
    return mat;
  }

  _getShaftWarningMaterial(sideKey = 'door') {
    const cacheKey = `__shaft_warn_${sideKey}`;
    if (this.doorSignMatCache.has(cacheKey)) {
      return this.doorSignMatCache.get(cacheKey);
    }
    const W = 256;
    const H = 160;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#18120a';
    ctx.fillRect(0, 0, W, H);

    // Diagonal yellow-and-black industrial hazard border along top & bottom bands
    ctx.fillStyle = '#e5a922';
    ctx.fillRect(0, 0, W, 22);
    ctx.fillRect(0, H - 22, W, 22);
    ctx.fillStyle = '#14100b';
    for (let sx = -24; sx < W + 24; sx += 24) {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 12, 0);
      ctx.lineTo(sx + 4, 22);
      ctx.lineTo(sx - 8, 22);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(sx, H - 22);
      ctx.lineTo(sx + 12, H - 22);
      ctx.lineTo(sx + 4, H);
      ctx.lineTo(sx - 8, H);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = '#e5a922';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 25, W - 8, H - 50);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffcc4d';
    ctx.font = 'bold 21px "Trebuchet MS", Helvetica, sans-serif';
    ctx.fillText('⚠ WARNING', W * 0.5, 56);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('ELEVATOR SHAFT', W * 0.5, 88);
    ctx.fillStyle = '#eab85c';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('NO 3RD FLOOR CAR STOP', W * 0.5, 118);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.38,
      metalness: 0.22,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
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
    return this._findRoomOnFloorAt(fl, x, z);
  }

  // =========================================================================
  // SUITE 219 / SUITE 319 TWO-STORY ORB CONTAINMENT ROTUNDA & MEZZANINE WELL
  // Connects Floor 2's Suite 219 Orb Sanctuary (baseY = +4.4m, roomH = 8.60m)
  // directly up through Floor 3's Suite 319 Mezzanine Gallery (baseY = +8.8m)
  // so 319's brass-railed catwalk & 319A–319H interior observation windows look
  // straight down onto the glowing Orb & armillary containment below!
  // =========================================================================
  _buildOrb219TwoStoryAtrium(floorId, addGeo, rawColliders, lightAnchors) {
    const X0 = ORB_WELL_X0;
    const X1 = ORB_WELL_X1;
    const Z0 = ORB_WELL_Z0;
    const Z1 = ORB_WELL_Z1;
    const wellLenX = X1 - X0;
    const wellLenZ = Z1 - Z0;
    const midX = (X0 + X1) * 0.5;
    const midZ = (Z0 + Z1) * 0.5;

    const y2 = (x) => this.getFloorY('2', x);
    const y3 = (x) => this.getFloorY('3', x);
    const SOFFIT_THICK = 0.24;
    const RAIL_H = 0.94;

    // 1. Shared Mezzanine Well Throat Fascia & Turned-Brass Balustrade at y3(x) (visible from BOTH Floor 2 & Floor 3!)
    // North & South throat cheeks (facing inward into the well)
    addGeo('woodTrim', makeSlopedQuad(X0, Z0, y3(X0) - SOFFIT_THICK, y3(X0) + 0.04, X1, Z0, y3(X1) - SOFFIT_THICK, y3(X1) + 0.04, 0, 1, 0.4, 1));
    addGeo('woodTrim', makeSlopedQuad(X1, Z1, y3(X1) - SOFFIT_THICK, y3(X1) + 0.04, X0, Z1, y3(X0) - SOFFIT_THICK, y3(X0) + 0.04, 0, -1, 0.4, 1));
    // West & East throat cheeks
    addGeo('woodTrim', makeSlopedQuad(X0, Z1, y3(X0) - SOFFIT_THICK, y3(X0) + 0.04, X0, Z0, y3(X0) - SOFFIT_THICK, y3(X0) + 0.04, 1, 0, 0.4, 1));
    addGeo('woodTrim', makeSlopedQuad(X1, Z0, y3(X1) - SOFFIT_THICK, y3(X1) + 0.04, X1, Z1, y3(X1) - SOFFIT_THICK, y3(X1) + 0.04, -1, 0, 0.4, 1));

    // Brass curb molding + mahogany/brass top handrails along all 4 sides of the well
    const slopeAng = Math.atan2(y3(X1) - y3(X0), wellLenX);
    for (const rz of [Z0 - 0.03, Z1 + 0.03]) {
      const curbBox = makeOrientedBox(midX, (y3(X0) + y3(X1)) * 0.5 + 0.04, rz, wellLenX + 0.14, 0.075, 0.09, 0);
      const topRail = makeOrientedBox(midX, (y3(X0) + y3(X1)) * 0.5 + RAIL_H, rz, wellLenX + 0.16, 0.055, 0.085, 0);
      const midRail = makeOrientedBox(midX, (y3(X0) + y3(X1)) * 0.5 + 0.16, rz, wellLenX + 0.12, 0.032, 0.05, 0);
      addGeo('brassTrim', curbBox);
      addGeo('woodTrim', topRail);
      addGeo('brassTrim', midRail);
      const nPosts = 22;
      for (let i = 1; i < nPosts; i++) {
        const px = X0 + (i / nPosts) * wellLenX;
        addGeo('brassTrim', makeOrientedBox(px, y3(px) + RAIL_H * 0.5, rz, 0.026, RAIL_H - 0.06, 0.026, 0));
      }
    }
    for (const rx of [X0 - 0.03, X1 + 0.03]) {
      const yR = y3(rx);
      addGeo('brassTrim', makeOrientedBox(rx, yR + 0.04, midZ, wellLenZ + 0.14, 0.075, 0.09, Math.PI * 0.5));
      addGeo('woodTrim', makeOrientedBox(rx, yR + RAIL_H, midZ, wellLenZ + 0.16, 0.055, 0.085, Math.PI * 0.5));
      addGeo('brassTrim', makeOrientedBox(rx, yR + 0.16, midZ, wellLenZ + 0.12, 0.032, 0.05, Math.PI * 0.5));
      for (let i = 1; i < 4; i++) {
        const pz = Z0 + (i / 4) * wellLenZ;
        addGeo('brassTrim', makeOrientedBox(rx, yR + RAIL_H * 0.5, pz, 0.026, RAIL_H - 0.06, 0.026, 0));
      }
    }
    // Four corner brass newel posts + glowing milk-glass finials
    for (const cx of [X0 - 0.03, X1 + 0.03]) {
      for (const cz of [Z0 - 0.03, Z1 + 0.03]) {
        const yn = y3(cx);
        addGeo('brassTrim', makeOrientedBox(cx, yn + 0.54, cz, 0.105, 1.08, 0.105, 0));
        const globe = new THREE.SphereGeometry(0.068, 10, 8);
        globe.translate(cx, yn + 1.14, cz);
        addGeo('milkGlassGlobe', globe);
      }
    }

    if (floorId === '3') {
      // Watertight Floor 3 balustrade colliders (marked isExt:true so doorway carving never clips them!)
      rawColliders.push(
        { x1: X0 - 0.04, z1: Z0 - 0.04, x2: X1 + 0.04, z2: Z0 - 0.04, nx: 0, nz: -1, isExt: true },
        { x1: X1 + 0.04, z1: Z1 + 0.04, x2: X0 - 0.04, z2: Z1 + 0.04, nx: 0, nz: 1, isExt: true },
        { x1: X0 - 0.04, z1: Z0 - 0.04, x2: X0 - 0.04, z2: Z1 + 0.04, nx: -1, nz: 0, isExt: true },
        { x1: X1 + 0.04, z1: Z0 - 0.04, x2: X1 + 0.04, z2: Z1 + 0.04, nx: 1, nz: 0, isExt: true }
      );

      // 2. Render Lower Floor 2 Suite 219 Containment Sanctuary (y2 .. y3 - SOFFIT_THICK) below the Floor 3 well!
      const SX0 = -126.24;
      const SX1 = -106.88;
      const SZ0 = -12.22;
      const SZ1 = 7.00;
      const lowerShape = new THREE.Shape();
      lowerShape.moveTo(SX0, -SZ0);
      lowerShape.lineTo(SX1, -SZ0);
      lowerShape.lineTo(SX1, -SZ1);
      lowerShape.lineTo(SX0, -SZ1);
      lowerShape.closePath();

      // Lower Floor 2 sanctuary parquet/mahogany floor at y2(x)
      const f2Geo = new THREE.ShapeGeometry(lowerShape);
      f2Geo.rotateX(-Math.PI * 0.5);
      const fp = f2Geo.attributes.position;
      const fu = f2Geo.attributes.uv;
      for (let i = 0; i < fp.count; i++) {
        const vx = fp.getX(i);
        const vz = fp.getZ(i);
        fp.setY(i, y2(vx));
        fu.setXY(i, vx * 0.34, vz * 0.34);
      }
      f2Geo.computeVertexNormals();
      addGeo('suite219Floor', f2Geo);

      // Lower soffit ceiling at y3(x) - SOFFIT_THICK with the exact ORB_WELL hole cut out
      const sofGeo = new THREE.ShapeGeometry(lowerShape);
      sofGeo.rotateX(Math.PI * 0.5);
      const sp = sofGeo.attributes.position;
      const su = sofGeo.attributes.uv;
      for (let i = 0; i < sp.count; i++) {
        const vx = sp.getX(i);
        const vz = -sp.getZ(i);
        sp.setZ(i, vz);
        sp.setY(i, y3(vx) - SOFFIT_THICK);
        su.setXY(i, vx * 0.32, vz * 0.32);
      }
      const sIdx = sofGeo.index.array;
      for (let i = 0; i < sIdx.length; i += 3) {
        const t = sIdx[i + 1];
        sIdx[i + 1] = sIdx[i + 2];
        sIdx[i + 2] = t;
      }
      sofGeo.computeVertexNormals();
      const { outside: keptSoffit } = splitGeoByXZBox(sofGeo, X0, X1, Z0, Z1);
      if (keptSoffit) addGeo('guastavinoDouble', keptSoffit);

      // Watertight lower Suite 219 perimeter walls + brass colonnade piers visible from upstairs
      const wallTopOff = 4.40 - SOFFIT_THICK;
      addGeo('suite219Wall', makeSlopedQuad(SX0, SZ0, y2(SX0), y2(SX0) + wallTopOff, SX1, SZ0, y2(SX1), y2(SX1) + wallTopOff, 0, 1, 0.25, 0.25));
      addGeo('suite219Wall', makeSlopedQuad(SX1, SZ1, y2(SX1), y2(SX1) + wallTopOff, SX0, SZ1, y2(SX0), y2(SX0) + wallTopOff, 0, -1, 0.25, 0.25));
      addGeo('suite219Wall', makeSlopedQuad(SX0, SZ1, y2(SX0), y2(SX0) + wallTopOff, SX0, SZ0, y2(SX0), y2(SX0) + wallTopOff, 1, 0, 0.25, 0.25));
      addGeo('suite219Wall', makeSlopedQuad(SX1, SZ0, y2(SX1), y2(SX1) + wallTopOff, SX1, SZ1, y2(SX1), y2(SX1) + wallTopOff, -1, 0, 0.25, 0.25));

      for (const px of [-121.8, -119.4, -113.1, -107.0]) {
        for (const pz of [-5.20, 0.02]) {
          addGeo('brassTrim', makeOrientedBox(px, y2(px) + wallTopOff * 0.5, pz, 0.24, wallTopOff, 0.36, 0));
        }
      }
      lightAnchors.push({ x: -116.8, y: y3(-116.8) + 1.8, z: midZ, nx: 0, nz: 1 });
    } else if (floorId === '2') {
      // 3. On Floor 2: Render the cantilevered 3rd-Floor Suite 319 Mezzanine Catwalk Deck & Mullioned Observation Windows overhead!
      const GX0 = -121.19;
      const GX1 = -106.92;
      const GZ0 = -4.55;
      const GZ1 = -0.83;
      const galShape = new THREE.Shape();
      galShape.moveTo(GX0, -GZ0);
      galShape.lineTo(GX1, -GZ0);
      galShape.lineTo(GX1, -GZ1);
      galShape.lineTo(GX0, -GZ1);
      galShape.closePath();

      // Underside soffit & top surface of 319 Mezzanine Catwalk at y3(x) - SOFFIT_THICK .. y3(x) (minus ORB_WELL!)
      for (const [yOff, matKey] of [[-SOFFIT_THICK, 'guastavinoDouble'], [0.0, 'suite219Floor']]) {
        const gDeck = new THREE.ShapeGeometry(galShape);
        gDeck.rotateX(-Math.PI * 0.5);
        const gp = gDeck.attributes.position;
        const gu = gDeck.attributes.uv;
        for (let i = 0; i < gp.count; i++) {
          const vx = gp.getX(i);
          const vz = gp.getZ(i);
          gp.setY(i, y3(vx) + yOff);
          gu.setXY(i, vx * 0.32, vz * 0.32);
        }
        gDeck.computeVertexNormals();
        const { outside: keptDeck } = splitGeoByXZBox(gDeck, X0, X1, Z0, Z1);
        if (keptDeck) addGeo(matKey, keptDeck);
      }

      // Upper 319 Observation Window Walls along North (GZ0) & South (GZ1) from y3(x) up to y3(x) + 4.20m!
      for (const [wz, inNz] of [[GZ0, 1], [GZ1, -1]]) {
        addGeo('darkBronzeMullion', makeSlopedQuad(GX0, wz, y3(GX0) - SOFFIT_THICK, y3(GX0) + 0.38, GX1, wz, y3(GX1) - SOFFIT_THICK, y3(GX1) + 0.38, 0, inNz, 0.25, 0.25));
        addGeo('suite219Wall', makeSlopedQuad(GX0, wz, y3(GX0) + 3.86, y3(GX0) + 4.20, GX1, wz, y3(GX1) + 3.86, y3(GX1) + 4.20, 0, inNz, 0.25, 0.25));
        addGeo('storefrontGlass', makeSlopedQuad(GX0, wz, y3(GX0) + 0.38, y3(GX0) + 3.86, GX1, wz, y3(GX1) + 0.38, y3(GX1) + 3.86, 0, inNz, 1, 1));
        const gMidX = (GX0 + GX1) * 0.5;
        const gLen = GX1 - GX0;
        const gyMid = (y3(GX0) + y3(GX1)) * 0.5;
        for (const barH of [0.38, 1.82, 2.58, 3.24, 3.86]) {
          addGeo('darkBronzeMullion', makeOrientedBox(gMidX, gyMid + barH, wz, gLen + 0.06, 0.055, 0.14, 0));
        }
        for (let vp = 0; vp <= 12; vp++) {
          const vx = GX0 + (vp / 12) * gLen;
          addGeo('darkBronzeMullion', makeOrientedBox(vx, y3(vx) + 2.12, wz, 0.055, 3.50, 0.14, 0));
        }
      }
      // East & West upper gallery end-walls
      addGeo('suite219Wall', makeSlopedQuad(GX0, GZ1, y3(GX0) - SOFFIT_THICK, y3(GX0) + 4.20, GX0, GZ0, y3(GX0) - SOFFIT_THICK, y3(GX0) + 4.20, 1, 0, 0.25, 0.25));
      addGeo('suite219Wall', makeSlopedQuad(GX1, GZ0, y3(GX1) - SOFFIT_THICK, y3(GX1) + 4.20, GX1, GZ1, y3(GX1) - SOFFIT_THICK, y3(GX1) + 4.20, -1, 0, 0.25, 0.25));
    }
  }
}
