import fs from 'fs';
import * as THREE from './vendor/three.module.min.js';

globalThis.__verifyTextOverflows = [];
globalThis.__verifyAkdenizActiveDraws = [];

function _verifyEstTextW(str, fontStr) {
  const s = String(fontStr || '16px sans-serif');
  const m = s.match(/(\d+(?:\.\d+)?)px/i);
  const px = m ? parseFloat(m[1]) : 16;
  const bold = /\bbold\b|[6-9]00/i.test(s);
  const mono = /courier|mono|consolas|menlo/i.test(s);
  const serif = !mono && /georgia|times|garamond|palatino|serif/i.test(s) && !/sans-serif/i.test(s);
  if (mono) return str.length * px * (bold ? 0.618 : 0.604);
  let u = 0;
  for (const ch of str) {
    if (' ilI.,:;\'!|1'.includes(ch)) u += 0.31;
    else if ('fjrt()[]{}-/"`'.includes(ch)) u += 0.39;
    else if ('sckvxyz?'.includes(ch)) u += 0.52;
    else if ('abdeghnopquL023456789$#_+=~^'.includes(ch)) u += 0.58;
    else if ('FTZJXYPEBCSRKDAVGNOQUH'.includes(ch)) u += 0.70;
    else if ('MWm@%&—…⇄↔→←↑↓·•'.includes(ch)) u += 0.88;
    else u += 0.61;
  }
  return u * px * (serif ? 0.99 : 1.04) * (bold ? 1.08 : 1.0);
}

globalThis.document = {
  createElement() {
    const cv = {
      width: 64,
      height: 64,
      style: {},
      _borders: [],
      addEventListener() {},
      removeEventListener() {},
      getContext() {
        const st = { font: '16px sans-serif', textAlign: 'left', tx: 0, ty: 0, rot: 0, sx: 1, sy: 1, stack: [], clipBox: null };
        let lastRect = null;
        return new Proxy(st, {
          set(t, p, v) { t[p] = v; return true; },
          get(t, k) {
            if (k === 'save') return () => t.stack.push({ font: t.font, textAlign: t.textAlign, tx: t.tx, ty: t.ty, rot: t.rot, sx: t.sx, sy: t.sy, clipBox: t.clipBox });
            if (k === 'restore') return () => { const prev = t.stack.pop(); if (prev) Object.assign(t, prev); };
            if (k === 'translate') return (dx, dy) => { t.tx += dx * t.sx; t.ty += dy * t.sy; };
            if (k === 'rotate') return (a) => { t.rot += a; };
            if (k === 'scale') return (sx, sy) => { t.sx *= sx; t.sy *= sy; };
            if (k === 'setTransform') return (a, b, c, d, e, f) => { if (a === 1 && d === 1 && !b && !c && !e && !f) { t.tx = 0; t.ty = 0; t.rot = 0; t.sx = 1; t.sy = 1; } };
            if (k === 'fillRect' || k === 'clearRect') return (rx, ry, rw, rh) => { if (rx <= 0 && ry <= 0 && rw >= cv.width && rh >= cv.height) cv._borders = []; };
            if (k === 'strokeRect') return (rx, ry, rw, rh) => { if (t.rot === 0) cv._borders.push({ x: t.tx + rx * t.sx, y: t.ty + ry * t.sy, w: rw * t.sx, h: rh * t.sy }); };
            if (k === 'rect') return (rx, ry, rw, rh) => { lastRect = { x: t.tx + rx * t.sx, y: t.ty + ry * t.sy, w: rw * t.sx, h: rh * t.sy }; };
            if (k === 'beginPath') return () => { lastRect = null; };
            if (k === 'clip') return () => { if (lastRect) t.clipBox = lastRect; };
            if (k === 'measureText') return (txt) => ({ width: _verifyEstTextW(String(txt ?? ''), t.font) });
            if (k === 'fillText' || k === 'strokeText') {
              return (txt, x, y, mw) => {
                const str = String(txt ?? '');
                if (!str.trim()) return;
                const rotMod = Math.abs(t.rot % Math.PI);
                if (rotMod > 0.08 && Math.abs(rotMod - Math.PI) > 0.08) return;
                const estW = _verifyEstTextW(str, t.font);
                const effW = (mw != null && Number.isFinite(mw) ? Math.min(estW, mw) : estW) * Math.abs(t.sx);
                const cx = t.tx + x * t.sx, cy = t.ty + y * t.sy;
                let left = cx, right = cx + effW;
                if (t.textAlign === 'center') { left = cx - effW * 0.5; right = cx + effW * 0.5; }
                else if (t.textAlign === 'right' || t.textAlign === 'end') { left = cx - effW; right = cx; }
                let bL = 0, bR = cv.width;
                for (const b of cv._borders) {
                  if (b.w >= 64 && b.h >= 22 && cx >= b.x + 1 && cx <= b.x + b.w - 1 && cy >= b.y + 1 && cy <= b.y + b.h - 1) {
                    bL = Math.max(bL, b.x);
                    bR = Math.min(bR, b.x + b.w);
                  }
                }
                if (t.clipBox) { bL = Math.max(bL, t.clipBox.x); bR = Math.min(bR, t.clipBox.x + t.clipBox.w); }
                if (str.startsWith('ACTIVE: ')) {
                  globalThis.__verifyAkdenizActiveDraws.push({ str, left, right, bL, bR, mw });
                }
                if (bL - left > 2.5 || right - bR > 2.5) {
                  globalThis.__verifyTextOverflows.push({ str, left, right, bL, bR, w: cv.width });
                }
              };
            }
            if (k === 'createImageData' || k === 'getImageData') {
              return (w = 128, h = 128) => ({ data: new Uint8ClampedArray(w * h * 4) });
            }
            if (k in t) return t[k];
            return () => ({ addColorStop() {} });
          },
        });
      },
    };
    return cv;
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
const { SteampunkPropSystem, getCanonicalStationDoc } = await import('./js/steampunk.js');
const { SoundEngine } = await import('./js/audio.js');
const { StationCollabStore } = await import('./js/shadows.js');
const { AchievementSystem } = await import('./js/achievements.js');

const ALL_FLOORS = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];
const world = JSON.parse(fs.readFileSync('./data/meta.json', 'utf8'));
if (world.floors.length !== 8 || world.floors.map((f) => f.id).join(',') !== ALL_FLOORS.join(',')) {
  throw new Error(`Expected 8 floors (${ALL_FLOORS.join(',')}), got: ${world.floors.map((f) => f.id).join(',')}`);
}
world.floors = ALL_FLOORS.map((fid) => JSON.parse(fs.readFileSync(`./data/floor_${fid}.json`, 'utf8')));
const dummyTex = new Proxy({ flyerTextures: [] }, { get(t, k) { return k in t ? t[k] : new THREE.Texture(); } });

const collab = new StationCollabStore();
const capturedRealWorldEffects = [];
const _origTriggerWorldEffect = collab.triggerWorldEffect.bind(collab);
collab.triggerWorldEffect = (id, opts = {}) => {
  if (opts && (opts.toast || opts.label)) {
    capturedRealWorldEffects.push({ id, opts: { ...opts } });
  }
  return _origTriggerWorldEffect(id, opts);
};
const building = new BuildingEngine(world, dummyTex);
const props = new SteampunkPropSystem(world, building, dummyTex, collab);
const sound = new SoundEngine();

for (const fid of ALL_FLOORS) {
  const bf = building.buildFloor(fid);
  if (!bf || !bf.colliders || bf.colliders.length === 0) {
    throw new Error(`Failed to build Floor ${fid}`);
  }
  const pf = props.buildFloorProps(fid);
  for (const fn of pf.animators) fn(1.0, 0.016, 1.0);
}
for (const fid of ALL_FLOORS) {
  const hull = building.getExteriorHullGroupForFloor(fid);
  if (!hull) throw new Error(`Missing exterior hull for ${fid}`);
}
console.log('PASS: Built all 8 3D floors (C, B, B.5, A, 1, 2, 3, 4) + exterior hull shells cleanly!');

function checkWalkableSegment(fid, ax, az, bx, bz, radius = 0.20) {
  const cols = building.builtFloors.get(fid).colliders;
  const steps = Math.max(16, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.04));
  for (let s = 0; s <= steps; s++) {
    const px = ax + (bx - ax) * (s / steps);
    const pz = az + (bz - az) * (s / steps);
    for (const c of cols) {
      const dx = c.x2 - c.x1;
      const dz = c.z2 - c.z1;
      const l2 = dx * dx + dz * dz || 1e-9;
      const t = Math.max(0, Math.min(1, ((px - c.x1) * dx + (pz - c.z1) * dz) / l2));
      const d = Math.hypot(px - (c.x1 + dx * t), pz - (c.z1 + dz * t));
      if (d < radius - 0.015) {
        return { ok: false, at: [px, pz], col: c, d };
      }
    }
  }
  return { ok: true };
}

// 1. Key blueprint doorway checks + stairwell clearances across all 8 floors
for (const st of world.stairs) {
  for (const ld of st.landings) {
    const rm = building.findRoomAt(ld.floor, ld.x, ld.z);
    if (!rm) throw new Error(`Stair ${st.id} landing on Floor ${ld.floor} (${ld.x}, ${ld.z}) is outside all rooms!`);
    const clear = checkWalkableSegment(ld.floor, ld.x, ld.z, ld.x, ld.z, 0.19);
    if (!clear.ok) throw new Error(`Stair ${st.id} landing on Floor ${ld.floor} collides with wall!`);
  }
}

// 2. Interior/exterior boundary integrity & Suite 160 seamless passages
for (const fid of ALL_FLOORS) {
  const fl = world.floors.find((f) => f.id === fid);
  for (const r of fl.rooms) {
    for (const e of r.edges) {
      if (e.exterior && e.neighbor != null && e.len >= 0.4) {
        throw new Error(`Floor ${fid} room ${r.id} has exterior=true on interior wall facing ${fl.rooms[e.neighbor]?.id}!`);
      }
    }
  }
}

// 3. Shared chalkboards, restroom plumbing, maintenance stockpiles, Level C landmarks & 0 NaN vertices
let washroomSinkBanks = 0;
let maintInteractables = 0;
let chalkDustMeshes = 0;
let totalPropMeshes = 0;
for (const fid of ALL_FLOORS) {
  const pf = props.builtFloors.get(fid);
  for (const it of pf.interactables) {
    if (it.label === 'Inspect Ruptured Washroom Sinks') washroomSinkBanks++;
    if (it.label === 'Inspect Maintenance Stockpile' || it.label === 'Inspect Utility Closet Supplies') maintInteractables++;
  }
  pf.group.traverse((obj) => {
    if (obj.isMesh) {
      totalPropMeshes++;
      if (obj.material === props.setpieces._chalkDustMat) chalkDustMeshes++;
      const pos = obj.geometry?.attributes?.position;
      if (pos) {
        for (let i = 0; i < pos.array.length; i++) {
          if (!Number.isFinite(pos.array[i])) {
            throw new Error(`NaN/Inf vertex on Floor ${fid} in mesh ${obj.name || obj.uuid}`);
          }
        }
      }
    }
  });
}

const cItems = props.builtFloors.get('C').interactables;
const bulkhead = cItems.find((it) => it.label === 'Test Hamerschlag Steam-Tunnel Bulkhead');
const seismo = cItems.find((it) => it.label === 'Advance Separation Seismograph Drum');
if (!bulkhead || !seismo) {
  throw new Error('Missing Sub-Basement Level C Hamerschlag Bulkhead or Separation Seismograph landmarks!');
}
if (!bulkhead.action(sound) || !seismo.action(sound)) {
  throw new Error('Sub-Basement Level C landmark action failed to return log text!');
}

const f4Items = props.builtFloors.get('4').interactables;
const brashear = f4Items.find((it) => it.label === 'Slew Brashear Equatorial Refractor');
const w3vc = f4Items.find((it) => it.label === 'Key W3VC Deep-Space Beacon (CQ W3VC)');
if (!brashear || !w3vc) {
  throw new Error('Missing Floor 4 Brashear Equatorial Refractor (434) or W3VC Deep-Space Beacon (446G/H)!');
}
if (!brashear.action(sound) || !w3vc.action(sound)) {
  throw new Error('Floor 4 landmark action failed to return log text!');
}

const bItems = props.builtFloors.get('B').interactables;
const sternBench = bItems.find((it) => it.label === 'Pulse Otto Stern Molecular-Beam Oven');
const thomasFlume = bItems.find((it) => it.label === 'Release Hydraulic Flood-Wave Gate');
if (!sternBench || !thomasFlume) {
  throw new Error('Missing Basement Level B Otto Stern Molecular-Beam Bench (B6) or Thomas Hydraulic Flume (B7)!');
}
if (!sternBench.action(sound) || !thomasFlume.action(sound)) {
  throw new Error('Basement Level B landmark action failed to return log text!');
}
for (const fn of props.builtFloors.get('B').animators) fn(2.5, 0.016, 1.0);

const f3Items = props.builtFloors.get('3').interactables;
const logicTheorist = f3Items.find((it) => it.label === 'Step Logic Theorist Proof Search (*2.85)');
const tachisto = f3Items.find((it) => it.label === 'Flash Tachistoscope & Log Saccade');
if (!logicTheorist || !tachisto) {
  throw new Error('Missing Floor 3 Logic Theorist Console (321) or Psychology Tachistoscope Rig (332P)!');
}
if (!logicTheorist.action(sound) || !tachisto.action(sound)) {
  throw new Error('Floor 3 landmark action failed to return log text!');
}
for (const fn of props.builtFloors.get('3').animators) fn(2.5, 0.016, 1.0);

const b5Items = props.builtFloors.get('B.5').interactables;
const gyrostat = b5Items.find((it) => it.label === 'Cage & Trim Station Attitude Gyrostat');
const speakingTube = b5Items.find((it) => it.label === 'Blow Pneumatic Speaking-Tube Whistle');
const aItems = props.builtFloors.get('A').interactables;
const plutoRover = aItems.find((it) => it.label === 'Ping CMU Pluto Rover Sonar Ring (1983)');
if (!gyrostat || !speakingTube || !plutoRover) {
  throw new Error('Missing Mezzanine B.5 Gyrostat/Speaking-Tube or Level A CMU Pluto Rover landmarks!');
}
if (!gyrostat.action(sound) || !speakingTube.action(sound) || !plutoRover.action(sound)) {
  throw new Error('Mezzanine B.5 or Level A landmark action failed to return log text!');
}
for (const fn of props.builtFloors.get('B.5').animators) fn(2.5, 0.016, 1.0);
for (const fn of props.builtFloors.get('A').animators) fn(2.5, 0.016, 1.0);

const f1Items = props.builtFloors.get('1').interactables;
const regVault = f1Items.find((it) => it.label === 'Dispatch Registrar Pneumatic Carrier Capsule');
const f2Items = props.builtFloors.get('2').interactables;
const labPress = f2Items.find((it) => it.label === 'Pull Broadside on Laboratory Hand Press (1923)');
const bessemer = f2Items.find((it) => /Bessemer Converter/i.test(it.label));
if (!regVault || !labPress || !bessemer) {
  throw new Error('Missing Floor 1 Registrar Pneumatic Vault (140F) or Floor 2 Laboratory Press (233A) / Bessemer Diorama (225C)!');
}
if (!regVault.action(sound) || !labPress.action(sound) || !bessemer.action(sound)) {
  throw new Error('Floor 1 or Floor 2 landmark action failed to return log text!');
}
for (const fn of props.builtFloors.get('1').animators) fn(2.5, 0.016, 1.0);
for (const fn of props.builtFloors.get('2').animators) fn(2.5, 0.016, 1.0);

// 5. Watertight 8-Floor BFS Envelope & Doorway Passability Check (prevents 236C / cavity leaks!)
for (const fid of ALL_FLOORS) {
  const bf = building.builtFloors.get(fid);
  const fl = world.floors.find((f) => f.id === fid);
  const buckets = new Map();
  const cell = 2.0;
  for (const c of bf.colliders) {
    const x0 = Math.floor((Math.min(c.x1, c.x2) - 0.5) / cell);
    const x1 = Math.floor((Math.max(c.x1, c.x2) + 0.5) / cell);
    const z0 = Math.floor((Math.min(c.z1, c.z2) - 0.5) / cell);
    const z1 = Math.floor((Math.max(c.z1, c.z2) + 0.5) / cell);
    for (let gx = x0; gx <= x1; gx++) {
      for (let gz = z0; gz <= z1; gz++) {
        const k = `${gx},${gz}`;
        if (!buckets.has(k)) buckets.set(k, []);
        buckets.get(k).push(c);
      }
    }
  }
  const isBlocked = (px, pz, rad = 0.195) => {
    const list = buckets.get(`${Math.floor(px / cell)},${Math.floor(pz / cell)}`);
    if (!list) return false;
    for (const c of list) {
      const dx = c.x2 - c.x1;
      const dz = c.z2 - c.z1;
      const l2 = dx * dx + dz * dz || 1e-9;
      const t = Math.max(0, Math.min(1, ((px - c.x1) * dx + (pz - c.z1) * dz) / l2));
      if (Math.hypot(px - (c.x1 + dx * t), pz - (c.z1 + dz * t)) < rad + (c.r || 0)) return true;
    }
    return false;
  };
  const isValidInterior = (px, pz) => {
    if (building.findRoomAt(fid, px, pz)) return true;
    for (const [ox, oz] of [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9], [0.65, 0.65], [-0.65, 0.65], [0.65, -0.65], [-0.65, -0.65]]) {
      if (building.findRoomAt(fid, px + ox, pz + oz)) return true;
    }
    for (const p of bf.doorPassages) {
      const u = Math.abs((px - p.x) * p.dx + (pz - p.z) * p.dz);
      const v = Math.abs((px - p.x) * p.nx + (pz - p.z) * p.nz);
      if (u <= p.hw + 0.15 && v <= (p.halfCav || 0.2) + 0.25) return true;
    }
    return false;
  };
  for (const p of bf.doorPassages) {
    if (isBlocked(p.x, p.z, 0.16)) {
      throw new Error(`Floor ${fid} doorway at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) is blocked by a collider!`);
    }
  }
  const step = 0.25;
  const vis = new Set();
  const q = [];
  for (const r of fl.rooms) {
    const sx = +(Math.round(r.center[0] / step) * step).toFixed(2);
    const sz = +(Math.round(r.center[1] / step) * step).toFixed(2);
    if (building.findRoomAt(fid, sx, sz)?.id !== r.id || isBlocked(sx, sz)) continue;
    const k = `${sx.toFixed(2)},${sz.toFixed(2)}`;
    if (!vis.has(k)) {
      vis.add(k);
      q.push([sx, sz, r.id]);
    }
  }
  let head = 0;
  while (head < q.length) {
    const [x, z, srcRoom] = q[head++];
    if (!isValidInterior(x, z)) {
      throw new Error(`Floor ${fid} exterior collider leak detected from room ${srcRoom} at (${x}, ${z})!`);
    }
    for (const [dx, dz] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
      const nx = +(x + dx).toFixed(2);
      const nz = +(z + dz).toFixed(2);
      const k = `${nx.toFixed(2)},${nz.toFixed(2)}`;
      if (vis.has(k) || isBlocked(nx, nz) || isBlocked((x + nx) * 0.5, (z + nz) * 0.5)) continue;
      vis.add(k);
      q.push([nx, nz, srcRoom]);
    }
  }
}

// 6. Verify null-guarded WebGL getProgramInfoLog in vendored Three.js & clean emitPageExit in main.js
const threeSrc = fs.readFileSync('./vendor/three.module.min.js', 'utf8');
if (threeSrc.includes('getProgramInfoLog(f).trim()')) {
  throw new Error('Unguarded getProgramInfoLog(f).trim() still present in vendor/three.module.min.js!');
}
const mainSrc = fs.readFileSync('./js/main.js', 'utf8');
const exitMatch = mainSrc.match(/const emitPageExit = \(\) => \{[\s\S]*?window\.addEventListener\('pagehide'/);
if (!exitMatch || exitMatch[0].includes('e.code')) {
  throw new Error('emitPageExit in js/main.js contains unbound event variable e!');
}

// 7. Verify Floor 2 ExteriorShell never protrudes above Floor 3 slab across Suite 319 windows
const shell2 = building.builtExteriorShells.get('2');
shell2.group.traverse((obj) => {
  if (!obj.isMesh) return;
  const pos = obj.geometry?.attributes?.position;
  if (!pos) return;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    if (vx >= -127.0 && vx <= -105.0 && vz >= -13.0 && vz <= 8.0) {
      const f3FloorY = building.getFloorY('3', vx);
      if (vy > f3FloorY + 0.25) {
        throw new Error(`Floor 2 exterior shell protrudes into Floor 3 Suite 319 window zone at (${vx.toFixed(2)}, ${vy.toFixed(2)}, ${vz.toFixed(2)})!`);
      }
    }
  }
});

// 8. Verify Two-Story Suite 219 / Suite 319 Atrium Well, Catwalk Clearances & Synced Overlook Console
const orb2Cons = props.builtFloors.get('2').interactables.find((it) => it.label === 'Shift Orb Resonance');
const orb3Cons = props.builtFloors.get('3').interactables.find((it) => it.label === 'Modulate Suite 219 Containment from 319 Overlook');
if (!orb2Cons || !orb3Cons) {
  throw new Error('Missing Floor 2 or Floor 3 Suite 219/319 Orb Containment Console!');
}
if (!orb2Cons.action(sound) || !orb3Cons.action(sound) || props._orb219ModeIdx !== 2) {
  throw new Error('Suite 219/319 cross-floor Orb harmonic synchronization failed!');
}
if (!checkWalkableSegment('3', -109.5, -3.92, -119.6, -3.92, 0.19).ok) {
  throw new Error('Suite 319 north mezzanine catwalk (-3.92) is obstructed!');
}
if (!checkWalkableSegment('3', -109.5, -1.46, -119.6, -1.46, 0.19).ok) {
  throw new Error('Suite 319 south mezzanine catwalk (-1.46) is obstructed!');
}
if (checkWalkableSegment('3', -115.0, -3.92, -115.0, -2.69, 0.19).ok) {
  throw new Error('Suite 319 mezzanine well balustrade collider failed to guard open shaft!');
}

// 4. Verify AchievementSystem & lazy off-floor chalkboard flush
const ach = new AchievementSystem(null, null);
for (const fid of ALL_FLOORS) ach.onFloorArrival(fid, 'ladder_up');
if (!ach.unlocked.has('deep_subbasement') || !ach.unlocked.has('all_six_decks')) {
  throw new Error('AchievementSystem failed 8-level unlock check!');
}

props.setpieces.setActiveFloor('1');
const recOffFloor = Array.from(props.setpieces.sharedBoards.entries()).find(([k]) => k.startsWith('2:'))?.[1];
const prevVer = recOffFloor.tex.version;
collab.addChalkOp(recOffFloor.meta.boardId, { k: 's', c: 1, w: 2, p: [100, 120, 220, 260] });
if (!props.setpieces._dirtyBoards.has(recOffFloor.meta.boardId) || recOffFloor.tex.version !== prevVer) {
  throw new Error('Off-floor chalkboard failed lazy deferral!');
}
props.setpieces.setActiveFloor('2');
if (props.setpieces._dirtyBoards.has(recOffFloor.meta.boardId) || recOffFloor.tex.version === prevVer) {
  throw new Error('Off-floor chalkboard failed on-arrival flush!');
}

// Verify Bessemer 225C Minigame & Decaying Shared World-Effect Store
const f2Props = props.buildFloorProps('2');
const bessemerItem = f2Props.interactables.find((it) => it.minigame?.id === 'bessemer_225c');
if (!bessemerItem) {
  throw new Error('Missing Bessemer 225C minigame interactable on Floor 2!');
}
collab.triggerWorldEffect('bessemer_hearth', { preset: 'amber_hearth', level: 1.0, durSec: 60, floor: '2', room: '225C' });
const fxNow = collab.getWorldEffect('bessemer_hearth');
if (!fxNow.active || fxNow.strength <= 0.9) {
  throw new Error('StationCollabStore world effect failed to activate!');
}
const ctrlSpec = bessemerItem.minigame.getControls({ collab });
if (!ctrlSpec || !Array.isArray(ctrlSpec.buttons) || ctrlSpec.buttons.length !== 4) {
  throw new Error('Bessemer 225C minigame controls malformed!');
}

// Verify Floor 4 W3VC 446G/H Pi-Network Carrier Lock Minigame & Ionospheric Clarity
const f4Props = props.buildFloorProps('4');
const w3vcItem = f4Props.interactables.find((it) => it.minigame?.id === 'w3vc_446');
if (!w3vcItem) {
  throw new Error('Missing W3VC 446G/H Pi-Network minigame on Floor 4!');
}
let w3vcSpec = w3vcItem.minigame.getControls({ collab });
let bestVal0 = w3vcSpec.meter.value;
for (let tries = 0; tries < 8; tries++) {
  w3vcSpec.buttons[0].onClick(sound, { collab });
  w3vcSpec = w3vcItem.minigame.getControls({ collab });
  if (w3vcSpec.meter.value > bestVal0) bestVal0 = w3vcSpec.meter.value;
}
while (w3vcItem.minigame.getControls({ collab }).meter.value < bestVal0 - 1e-6) {
  w3vcItem.minigame.getControls({ collab }).buttons[0].onClick(sound, { collab });
}
for (let tries = 0; tries < 8 && w3vcItem.minigame.getControls({ collab }).meter.value < 0.99; tries++) {
  w3vcItem.minigame.getControls({ collab }).buttons[1].onClick(sound, { collab });
}
w3vcItem.minigame.getControls({ collab }).buttons[2].onClick(sound, { collab });
const w3vcFx = collab.getWorldEffect('w3vc_ion_clear');
if (!w3vcFx.active || w3vcFx.preset !== 'ion_clear') {
  throw new Error('W3VC 446G/H minigame failed to trigger w3vc_ion_clear world effect!');
}

// Verify Floor 3 380 / 380A / 380B shaft cluster opens ONLY onto 319H, Porter West Lift stops at Floor 2 (not Floor 3),
// and 380 has the open hoistway cab-hatch drop interactable!
const f3Rooms = world.floors.find((f) => f.id === '3').rooms;
const r380cIdx = f3Rooms.findIndex((r) => r.id === '380C');
for (const rid of ['380', '380A', '380B']) {
  const rm = f3Rooms.find((r) => r.id === rid);
  const bad = rm.edges.some((e) => e.neighbor === r380cIdx && e.openings && e.openings.length > 0);
  if (bad) throw new Error(`${rid} still has an opening into 380C!`);
}
const pwLift = world.lifts.find((l) => l.id === 'porter_west');
if (pwLift.stops.some((s) => s.floor === '3')) {
  throw new Error('Porter West Lift should not stop on Floor 3!');
}
const f3ShaftProps = props.buildFloorProps('3');
const shaftDropItem = f3ShaftProps.interactables.find((it) => it.isShaftDrop && !it.isPodHelm);
if (!shaftDropItem) {
  throw new Error('Missing Room 380 cab roof escape hatch drop interactable on Floor 3!');
}
const podItem = f3ShaftProps.interactables.find((it) => it.isPodHelm);
if (!podItem || !podItem.action(sound)) {
  throw new Error('Missing or broken Kubrick 2001 EVA Pod 4 helm interactable on Floor 3 shaft!');
}
const podScene = new THREE.Scene();
const podRig = props.buildGlobalEvaPod4(podScene);
podRig.root.traverse((obj) => {
  if (!obj.isMesh) return;
  const p = obj.geometry?.attributes?.position;
  if (!p) return;
  for (let i = 0; i < p.count; i++) {
    if (!Number.isFinite(p.getX(i)) || !Number.isFinite(p.getY(i)) || !Number.isFinite(p.getZ(i))) {
      throw new Error('Global EVA Pod 4 has NaN/Inf vertex!');
    }
  }
});
props.evaPodState.status = 1;
props.evaPodState.tx = -103.51;
props.evaPodState.ty = props.evaPodHome.y;
props.evaPodState.tz = -24.0;
props.updateGlobalEvaPod4(1.5, 0.05);
if (!podRig.rearHatch.visible || !podRig.pilotSilhouette.visible) {
  throw new Error('Global EVA Pod 4 failed to seal rear hatch or display pilot silhouette when flying!');
}
props.evaPodState.status = 0;
props.updateGlobalEvaPod4(2.0, 1.0);

// Verify 3D Exterior Hull Collision prevents EVA Pod 4 from entering Baker-Porter Hall from walls or roof,
// while allowing free exterior flight and Pod Bay 4 docking!
const [freeX, freeY, freeZ, freeBlk] = building.resolveEvaPodCollision(-103.51, props.evaPodHome.y, -25.0, -100.0, props.evaPodHome.y, -25.0);
if (freeBlk || Math.abs(freeX - (-100.0)) > 0.01) {
  throw new Error('EVA Pod 4 blocked prematurely in free exterior space!');
}
// Attempt to fly south from z = -12.5 straight through Porter Hall's north brick wall into Floor 2 Room 219
let pxPod = -115.0, pyPod = building.getFloorY('2', -115.0) + 2.0, pzPod = -14.5;
for (let step = 0; step < 30; step++) {
  const [rx, ry, rz] = building.resolveEvaPodCollision(pxPod, pyPod, pzPod, pxPod, pyPod, pzPod + 0.35);
  pxPod = rx; pyPod = ry; pzPod = rz;
}
if (building.findRoomAt('2', pxPod, pzPod)) {
  throw new Error(`EVA Pod 4 penetrated inside Floor 2 building interior at (${pxPod.toFixed(2)}, ${pzPod.toFixed(2)})!`);
}
// Attempt to dive downward from y = 28m through Floor 4's copper observatory roof at Room 434C (x = 5.0, z = 2.7)
let rxRoof = 5.0, ryRoof = 28.0, rzRoof = 2.7;
for (let step = 0; step < 40; step++) {
  const [rx, ry, rz] = building.resolveEvaPodCollision(rxRoof, ryRoof, rzRoof, rxRoof, ryRoof - 0.35, rzRoof);
  rxRoof = rx; ryRoof = ry; rzRoof = rz;
}
if (ryRoof < building.getFloorY('4', 5.0) + 6.0) {
  throw new Error(`EVA Pod 4 penetrated downward through Floor 4 roof to y=${ryRoof.toFixed(2)}!`);
}

// Verify ExteriorShell_2 (279) & ExteriorShell_1 (175) never cap the open Room 380 hoistway shaft with roof tile!
for (const sfid of ['2', '1']) {
  const sh = building.builtExteriorShells.get(sfid);
  sh.group.traverse((obj) => {
    if (!obj.isMesh || obj.material !== building.materials.exteriorRoofTile) return;
    const p = obj.geometry?.attributes?.position;
    if (!p) return;
    const idx = obj.geometry.index;
    const triCount = idx ? idx.count / 3 : p.count / 3;
    for (let t = 0; t < triCount; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      const cxT = (p.getX(i0) + p.getX(i1) + p.getX(i2)) / 3;
      const czT = (p.getZ(i0) + p.getZ(i1) + p.getZ(i2)) / 3;
      if (cxT >= -104.70 && cxT <= -102.30 && czT >= -9.00 && czT <= -6.30) {
        throw new Error(`ExteriorShell_${sfid} roof tile seals the open 380 hoistway shaft at (${cxT.toFixed(2)}, ${czT.toFixed(2)})!`);
      }
    }
  });
}

// Verify default Floor 1 for all 3 lifts, Ground Floor Akdeniz GPU CRT monitor & smaller wall-mounted Making Math poster
for (const lid of ['baker_east', 'porter_west', 'adamson_lift']) {
  if (props.getLiftFloor(lid) !== '1') {
    throw new Error(`Lift ${lid} should default to Floor 1, got ${props.getLiftFloor(lid)}!`);
  }
}
const f1Props = props.buildFloorProps('1');
const akdenizItem = f1Props.interactables.find((it) => it.label === 'Inspect Akdeniz GPU Cluster Monitor (Live)');
if (!akdenizItem || !akdenizItem.action(sound)) {
  throw new Error('Missing or broken Floor 1 Akdeniz GPU Cluster CRT monitor!');
}
const ghCommitsItem = f1Props.interactables.find((it) => it.label === 'Inspect GitHub Commit Revision Log (Live)');
if (!ghCommitsItem || !ghCommitsItem.action(sound) || Math.abs(ghCommitsItem.x - 146.85) > 0.5 || Math.abs(ghCommitsItem.z - 5.685) > 0.5) {
  throw new Error('Missing or misplaced Floor 1 Room 160 GitHub Commit Revision Log panel!');
}
const ganeshaItem = f1Props.interactables.find((it) => it.label === 'Inspect Ganesha System Health Board (Live)');
if (!ganeshaItem || !ganeshaItem.action(sound) || Math.abs(ganeshaItem.x - 90.60) > 0.5) {
  throw new Error('Missing or misplaced Floor 1 Corridor Ganesha System Health board!');
}
// Verify Dietrich College Beaux-Arts East Entrance Pavilion & EVA Pod exterior hull collision
{
  const extHull = building.getExteriorHullGroupForFloor('__EXTERIOR__');
  const pav = extHull.children.find((ch) => ch.name === 'DietrichEastPavilion');
  if (!pav || pav.children.length < 6) {
    throw new Error('Missing or incomplete DietrichEastPavilion group on exteriorHullRoot!');
  }
  const yE1 = building.getFloorY('1', 159.10);
  const [rx] = building.resolveEvaPodCollision(162.5, yE1 + 4.5, -1.72, 158.0, yE1 + 4.5, -1.72);
  if (rx < 161.4) {
    throw new Error(`EVA Pod failed to collide with Dietrich East Pavilion facade (got x=${rx.toFixed(2)})!`);
  }
}
// Verify Mezzanine B.5 Room B50 Sperry Attitude Gyrostat Minigame & trim_steady world effect
{
  const fb5Props = props.buildFloorProps('B.5');
  const gyroItem = fb5Props.interactables.find((it) => it.minigame?.id === 'gyrostat_b50');
  if (!gyroItem) throw new Error('Missing Mezzanine B.5 Room B50 Sperry Gyrostat minigame!');
  let firedFx = null;
  const mockGame = {
    playerName: 'Verifier',
    collab: {
      getWorldEffect: () => firedFx,
      triggerWorldEffect: (id, spec) => { firedFx = { id, ...spec, active: true, remainSec: spec.durSec }; },
    },
  };
  // Step Pitch [1] (1 -> 4 = 3 clicks) and Roll [2] (6 -> 3 = 5 clicks) into datum lock
  for (let i = 0; i < 3; i++) gyroItem.minigame.getControls(mockGame).buttons[0].onClick(sound);
  for (let i = 0; i < 5; i++) gyroItem.minigame.getControls(mockGame).buttons[1].onClick(sound);
  const ctrl = gyroItem.minigame.getControls(mockGame);
  if (!ctrl.buttons[2].active) throw new Error('Gyrostat B50 should be ready to cage at target pitch=4, roll=3!');
  ctrl.buttons[2].onClick(sound, mockGame);
  if (!firedFx || firedFx.preset !== 'trim_steady') {
    throw new Error('Gyrostat B50 failed to trigger trim_steady multiplayer world effect!');
  }
}
// Verify Basement B Room B6 Otto Stern Molecular-Beam Minigame & vacuum_violet world effect
{
  const fbProps = props.buildFloorProps('B');
  const sternItem = fbProps.interactables.find((it) => it.minigame?.id === 'stern_b6');
  if (!sternItem) throw new Error('Missing Basement B Room B6 Otto Stern Molecular-Beam minigame!');
  let firedFx = null;
  const mockGame = {
    playerName: 'Verifier',
    collab: {
      getWorldEffect: () => firedFx,
      triggerWorldEffect: (id, spec) => { firedFx = { id, ...spec, active: true, remainSec: spec.durSec }; },
    },
  };
  // Step Chopper [1] (2 -> 5 = 3 clicks) and Magnet Gradient [2] (1 -> 4 = 3 clicks) for Cs-133 spin doublet
  for (let i = 0; i < 3; i++) sternItem.minigame.getControls(mockGame).buttons[0].onClick(sound);
  for (let i = 0; i < 3; i++) sternItem.minigame.getControls(mockGame).buttons[1].onClick(sound);
  const ctrl = sternItem.minigame.getControls(mockGame);
  if (!ctrl.buttons[2].active) throw new Error('Otto Stern B6 should resolve Cs-133 doublet at chopper=5, grad=4!');
  ctrl.buttons[2].onClick(sound, mockGame);
  if (!firedFx || firedFx.preset !== 'vacuum_violet') {
    throw new Error('Otto Stern B6 failed to trigger vacuum_violet multiplayer world effect!');
  }
}
const mathPoster = f1Props.interactables.find((it) => it.label === 'Read Course Poster (Making Math)');
if (!mathPoster || mathPoster.z < 2.0 || mathPoster.x > 141.55) {
  throw new Error('Making Math poster should be wall-mounted on Floor 1 south wall clear of the x=142.55 corkboard!');
}
const bachBeacon = f1Props.soundBeacons.find((b) => b.kind === 'radio_bach' && b.active !== false);
if (!bachBeacon) {
  throw new Error('Missing Floor 1 Room 152 radio initially tuned to radio_bach!');
}
const dRiemann = Math.hypot(bachBeacon.x - 122.6, bachBeacon.z - (-2.4));
const rbRiemann = dRiemann < bachBeacon.radius ? Math.pow(1 - dRiemann / bachBeacon.radius, 1.15) : 0;
const dEast = Math.hypot(bachBeacon.x - 148.0, bachBeacon.z - (-1.9));
if (rbRiemann <= 0.04 || rbRiemann >= 0.30 || dEast < bachBeacon.radius) {
  throw new Error(`Bach radio proximity at Riemann sculpture (${rbRiemann.toFixed(3)}, d=${dRiemann.toFixed(1)}m) or east foyer (d=${dEast.toFixed(1)}m) out of target range!`);
}
// Verify 7-station radio tuning cycle (W3VC -> Bach -> Modern Synthwave -> CMU Ambient -> EBS -> Riemannian -> Standby)
const radioItem = f1Props.interactables.find((it) => it.label && it.label.includes('Tune Shortwave Receiver'));
if (!radioItem) throw new Error('Missing Floor 1 shortwave radio interactable!');
const seenStations = new Set();
for (let k = 0; k < 7; k++) seenStations.add(String(radioItem.action(sound)));
if (seenStations.size < 7) throw new Error(`Expected 7 distinct radio bands, got ${seenStations.size}!`);
// Verify rideable Baker Hall downhill swivel office chair on Floor 1 & Floor 2
const f1Chair = f1Props.interactables.find((it) => Boolean(it.chairRide));
const f2PropsChk = props.buildFloorProps('2');
const f2Chair = f2PropsChk.interactables.find((it) => Boolean(it.chairRide));
if (!f1Chair || !f2Chair) {
  throw new Error('Missing rideable Baker Hall downhill swivel office chair on Floor 1 or Floor 2!');
}
// Simulate hands-free downhill coasting along Floor 1 corridor colliders from x=134.8
{
  const f1Built = building.buildFloor('1');
  let cx = f1Chair.chairRide.x;
  let cz = f1Chair.chairRide.z;
  let vx = -1.85;
  const startX = cx;
  for (let frame = 0; frame < 120; frame++) {
    const dt = 0.016;
    const slope = building.getSlopeY(cx + 0.5) - building.getSlopeY(cx - 0.5);
    vx = (vx - slope * 265.0 * dt) * Math.exp(-0.20 * dt);
    let nx = cx + vx * dt;
    let nz = cz;
    for (const col of f1Built.colliders) {
      if (nx < Math.min(col.x1, col.x2) - 0.24 || nx > Math.max(col.x1, col.x2) + 0.24) continue;
      if (nz < Math.min(col.z1, col.z2) - 0.24 || nz > Math.max(col.z1, col.z2) + 0.24) continue;
      const svx = col.x2 - col.x1, svz = col.z2 - col.z1;
      const l2 = svx * svx + svz * svz;
      if (l2 < 1e-6) continue;
      const t = Math.max(0, Math.min(1, ((nx - col.x1) * svx + (nz - col.z1) * svz) / l2));
      const ddx = nx - (col.x1 + t * svx), ddz = nz - (col.z1 + t * svz);
      const d2 = ddx * ddx + ddz * ddz;
      if (d2 < 0.24 * 0.24 && d2 > 1e-8) {
        const d = Math.sqrt(d2);
        nx += (ddx / d) * (0.24 - d);
        nz += (ddz / d) * (0.24 - d);
      }
    }
    cx = nx;
    cz = nz;
  }
  if (startX - cx < 4.5 || Math.abs(vx) < 3.0) {
    throw new Error(`Chair failed to accelerate downhill cleanly: moved ${(startX - cx).toFixed(2)}m, vx=${vx.toFixed(2)} m/s`);
  }
}

props.setLiftFloor('porter_west', '1');
for (const fn of f3ShaftProps.animators) fn(1.0, 0.016, 1.0);
const expectedPodEyeDiff = Math.abs(shaftDropItem.y - podItem.y);
if (expectedPodEyeDiff > 1.2) {
  throw new Error(`Cab roof hatch (${shaftDropItem.y.toFixed(2)}) did not align with Pod Bay 4 (${podItem.y.toFixed(2)}) when Porter West Lift is on Floor 1!`);
}
props.setLiftFloor('porter_west', 'A');
if (!shaftDropItem.getDynamicLabel().includes('Floor A')) {
  throw new Error('Room 380 shaft drop failed to track saved Porter West Lift position at Floor A!');
}
for (const fn of f3ShaftProps.animators) fn(1.0, 0.016, 1.0);
props.setLiftFloor('porter_west', '1');

// Verify Grad Lounge (161D) Wake-Up Nook, clear walk into East Foyer (176), & all 7 Station Highlight jump points
{
  const spawnX = world.spawn.x;
  const spawnZ = world.spawn.z;
  const spawnRm = building.findRoomAt('1', spawnX, spawnZ);
  if (!spawnRm || spawnRm.id !== '161D' || spawnRm.spaceType !== 'lounge') {
    throw new Error(`Expected spawn in Floor 1 Room 161D Graduate Lounge, got ${spawnRm?.id} (${spawnRm?.spaceType})!`);
  }
  const wakeNote = f1Props.interactables.find(
    (it) => it.label && it.label.includes('Evacuation Directive')
  );
  const dirBoard = f1Props.interactables.find((it) => it.label && it.label.includes('Station Directory'));
  const foyerLogbook = f1Props.interactables.find(
    (it) => it.x > 148 && it.label && it.label.includes('Open Station Visitor Logbook')
  );
  const zetaLogbook = f1Props.interactables.find(
    (it) => it.x < 130 && it.label && it.label.includes('Open Station Logbook')
  );
  const foyerChalk = f1Props.interactables.find((it) => it.boardId === '1:176');
  const loungeChalk = f1Props.interactables.find((it) => it.boardId === '1:161D');
  if (!wakeNote || !dirBoard || !foyerLogbook || !zetaLogbook || !foyerChalk || !loungeChalk) {
    throw new Error('Missing Grad Lounge (161D) or East Foyer (176) welcome ensemble interactables!');
  }
  const dNote = Math.hypot(wakeNote.x - spawnX, wakeNote.z - spawnZ);
  if (dNote > 2.0 || dNote >= wakeNote.radius) {
    throw new Error(`Wake-Up Evacuation Note (${dNote.toFixed(2)}m) must be immediately within [E] reach of spawn!`);
  }
  if (!props.setpieces.sharedBoards.has('1:176') || !props.setpieces.sharedBoards.has('1:161D')) {
    throw new Error('Shared chalkboards 1:176 or 1:161D not registered in SetpieceBuilder.sharedBoards!');
  }
  // Ensure East Foyer chalkboard (1:176) & Directory Board have generous clearance from Dietrich & Bas-Relief plaques!
  if (foyerChalk.x + 0.87 > 152.60 || dirBoard.x + 0.57 > 152.40) {
    throw new Error(`East Foyer wall overlap detected: chalk.x=${foyerChalk.x}, dir.x=${dirBoard.x}`);
  }
  // Verify dropped-papers breadcrumb trail leading from 161D Grad Lounge -> Suite 161 -> 176 Main Hall!
  const paperTrailGrp = f1Props.group.getObjectByName('gradLoungePaperTrail');
  const spilledDossier = f1Props.interactables.find(
    (it) => it.label && it.label.includes('Spilled Seminar Dossier')
  );
  if (!paperTrailGrp || paperTrailGrp.children.length < 22 || !spilledDossier) {
    throw new Error(
      `Missing or incomplete gradLoungePaperTrail (${paperTrailGrp?.children?.length || 0} meshes, dossier=${Boolean(spilledDossier)})!`
    );
  }
  for (const sheet of paperTrailGrp.children) {
    const sx = sheet.position.x;
    const sz = sheet.position.z;
    const pChk = checkWalkableSegment('1', sx, sz, sx, sz, 0.14);
    if (!pChk.ok) {
      throw new Error(`Dropped paper mesh at (${sx.toFixed(2)}, ${sz.toFixed(2)}) clips wall/collider!`);
    }
  }
  // Verify Chapter 1 Slow-Burn Narrative Chain: 161D Gaiasphere Journal (03:38 reflection) ->
  // 03:46 Directive 219-Omega -> Floor 4 W3VC Creed Teleprinter decoding & persistent discovery!
  const loungeBook = f1Props.interactables.find(
    (it) => it.label && it.label.includes('Departure for the Miami Gaiasphere') || (it.label && it.label.includes('03:38 Station Time'))
  );
  if (!loungeBook) {
    throw new Error('Missing BH 161D Gaiasphere Linking-Book narrative entry!');
  }
  const f4PropsChk = props.buildFloorProps('4');
  const w3vcRig = f4PropsChk.interactables.find((it) => it.minigame && it.minigame.id === 'w3vc_446');
  const creedTape = f4PropsChk.interactables.find(
    (it) => it.label && it.label.includes('W3VC Severance Intercept Tape')
  );
  if (!w3vcRig || !creedTape) {
    throw new Error('Missing W3VC Transceiver or Creed Model 75 Severance Teleprinter in Floor 4 Room 446G/H!');
  }
  {
    let lastLetterOpened = null;
    const unlockedSet = new Set();
    const mockGame = {
      collab,
      travelerName: 'Verifier',
      recordDiscovery: (id) => {
        const fresh = !unlockedSet.has(id);
        unlockedSet.add(id);
        return fresh;
      },
      hasDiscovery: (id) => unlockedSet.has(id),
      openLetterModal: (lt) => { lastLetterOpened = lt; },
    };
    creedTape.action(sound, mockGame);
    if (!lastLetterOpened || lastLetterOpened.id !== 'w3vc_severance_tape_garbled') {
      throw new Error(`Expected garbled severance tape before W3VC lock, got ${lastLetterOpened?.id}!`);
    }
    // Tune W3VC below 1.42:1 SWR and key beacon to permanently unlock the 04:00 Severance Transcript!
    let lockedOk = false;
    for (let p = 0; p < 8 && !lockedOk; p++) {
      for (let l = 0; l < 8; l++) {
        const ctrls = w3vcRig.minigame.getControls(mockGame);
        if (ctrls.buttons[2].active) {
          ctrls.buttons[2].onClick(sound, mockGame);
          lockedOk = true;
          break;
        }
        ctrls.buttons[1].onClick(sound, mockGame);
      }
      if (!lockedOk) w3vcRig.minigame.getControls(mockGame).buttons[0].onClick(sound, mockGame);
    }
    if (!lockedOk || !unlockedSet.has('w3vc_severance_log')) {
      throw new Error('W3VC carrier lock failed to record persistent discovery w3vc_severance_log!');
    }
    // Clear timed shared world effects to prove personal discovery remains readable independently!
    collab.effects?.clear?.();
    creedTape.action(sound, mockGame);
    if (!lastLetterOpened || lastLetterOpened.id !== 'w3vc_severance_tape_decoded') {
      throw new Error(`Expected persistent decoded 04:00 Severance Transcript after timer expiry, got ${lastLetterOpened?.id}!`);
    }
  }
  // Verify Sealed Hard-Vacuum Philosophy Office BH 161F, Asteroid Breach Diorama & Clark Glymour Causal Notice!
  {
    const f1BuiltChk = building.builtFloors.get('1');
    const door161F = f1BuiltChk.doors.find((d) => Math.abs(d.x - 152.395) < 0.25 && Math.abs(d.z + 13.252) < 0.25);
    if (!door161F || !door161F.isSealed) {
      throw new Error('Expected Floor 1 Room 161F door to be hermetically sealed (isSealed === true)!');
    }
    const breachGrp = f1Props.group.getObjectByName('philosophy161FAsteroidBreach');
    const glymourNote = f1Props.interactables.find(
      (it) => it.label && it.label.includes('Clark Glymour Causal Advisory')
    );
    if (!breachGrp || breachGrp.children.length < 25 || !glymourNote) {
      throw new Error(`Missing Philosophy 161F asteroid breach vignette (${breachGrp?.children?.length || 0} objs) or Clark Glymour notice!`);
    }
  }
  // Verify Floor 3 Room 321 Simon-Newell-Shaw Logic Theorist (*2.85) Inference Minigame & IPL-V Trace Discovery!
  {
    const f3PropsLt = props.builtFloors.get('3');
    const ltItem = f3PropsLt.interactables.find((it) => it.minigame && it.minigame.id === 'lt_321');
    if (!ltItem) {
      throw new Error('Missing lt_321 Logic Theorist Close-Up Inspection minigame in Floor 3 Room 321!');
    }
    const ltDisc = new Set();
    let ltOpenedLetter = null;
    const ltMockGame = {
      collab,
      travelerName: 'Verifier',
      recordDiscovery: (id) => {
        const fresh = !ltDisc.has(id);
        ltDisc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => ltDisc.has(id),
      openLetterModal: (lt) => { ltOpenedLetter = lt; },
    };
    // Verify diagnostic failure before configuring Chaining + Syllogism *2.06 + *1.3 Addition
    const failMsg = ltItem.minigame.getControls(ltMockGame).buttons[3].onClick(sound, ltMockGame);
    if (!failMsg.includes('FAILURE') && !failMsg.includes('1910')) {
      throw new Error(`Expected meaningful diagnostic feedback on unaligned *2.85 branch, got: ${failMsg}`);
    }
    // Select Chaining + Syllogism *2.06 + *1.3 Addition via visible button labels (no magic tap indices!)
    for (let k = 0; k < 4; k++) {
      const c = ltItem.minigame.getControls(ltMockGame);
      if (c.buttons[0].label.includes('CHAINING')) break;
      c.buttons[0].onClick(sound, ltMockGame);
    }
    for (let k = 0; k < 3; k++) {
      const c = ltItem.minigame.getControls(ltMockGame);
      if (c.buttons[1].label.includes('*2.06')) break;
      c.buttons[1].onClick(sound, ltMockGame);
    }
    // Verify cycling [3] Axiom across all 3 options produces 3 distinct leaf paths and zero pre-execution score leak
    const seenLeafPaths = new Set();
    for (let k = 0; k < 3; k++) {
      const c = ltItem.minigame.getControls(ltMockGame);
      seenLeafPaths.add(c.meter.label);
      c.buttons[2].onClick(sound, ltMockGame);
    }
    if (seenLeafPaths.size !== 3) {
      throw new Error(`Expected 3 distinct leaf paths across [3] Axiom choices, got ${Array.from(seenLeafPaths).join(', ')}`);
    }
    for (let k = 0; k < 4; k++) {
      const c = ltItem.minigame.getControls(ltMockGame);
      if (c.buttons[2].label.includes('*1.3 ADDITION')) break;
      c.buttons[2].onClick(sound, ltMockGame);
    }
    if (ltItem.minigame.getControls(ltMockGame).meter.value >= 0.90) {
      throw new Error('Logic Theorist 321 leaked winning meter score prior to [4] Execute Proof!');
    }
    const qedMsg = ltItem.minigame.getControls(ltMockGame).buttons[3].onClick(sound, ltMockGame);
    if (
      !qedMsg.includes('Q.E.D. IN 3 STEPS') ||
      !ltDisc.has('lt_321_l4_subgoal') ||
      !collab.getWorldEffect('lt_321_harmonic_gold')?.active
    ) {
      throw new Error(`Logic Theorist 321 failed to trigger lt_321_harmonic_gold or unlock lt_321_l4_subgoal: ${qedMsg}`);
    }
    collab.effects?.clear?.();
    ltItem.minigame.getControls(ltMockGame).buttons[4].onClick(sound, ltMockGame);
    if (!ltOpenedLetter || ltOpenedLetter.id !== 'lt_321_ipl_v_orbital_subgoal_trace') {
      throw new Error('Logic Theorist 321 failed to open persistent IPL-V Orbital Subgoal Trace!');
    }

    // Verify Suite 219 / 319 Four-Relay Phase-Lock, Standing-Wave Sightline Aperture & Floor 3 Soffit Clearance (?v=144)
    const f2OrbProps = props.builtFloors.get('2');
    const f3OrbProps = props.builtFloors.get('3');
    const oc2 = f2OrbProps.interactables.find((it) => it.isOrb219Ocular);
    const oc3 = f3OrbProps.interactables.find((it) => it.isOrb219Ocular);
    let ap2 = null;
    f2OrbProps.group.traverse((o) => { if (o.name === 'orb219PhaseAperture') ap2 = o; });
    let ap3 = null;
    f3OrbProps.group.traverse((o) => { if (o.name === 'orb319PhaseAperture') ap3 = o; });
    if (!oc2 || !oc3 || !ap2 || !ap3) {
      throw new Error('Missing Suite 219/319 Standing-Wave Sightline Ocular or Phase-Echo Aperture group!');
    }
    const orbDisc = new Set();
    let orbPlate = null;
    const partialRelays = new Set(['relay_phil', 'relay_stat']);
    props.setpieces.activeRelayIds = partialRelays;
    for (const fn of f2OrbProps.animators) fn(1.2, 0.6, 1.0);
    for (const fn of f3OrbProps.animators) fn(1.2, 0.6, 1.0);
    const orbMockGame = {
      activeRelays: partialRelays,
      recordDiscovery: (id) => {
        const fresh = !orbDisc.has(id);
        orbDisc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => orbDisc.has(id),
      openLetterModal: (lt) => { orbPlate = lt; },
    };
    const partialMsg = oc2.action(sound, orbMockGame);
    if (ap2.visible || ap3.visible || !partialMsg.includes('2/4 RELAYS ALIGNED') || orbDisc.has('orb_219_aperture_witnessed')) {
      throw new Error(`Suite 219 aperture opened prematurely on 2/4 relays: ${partialMsg}`);
    }
    const fullRelays = new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']);
    props.setpieces.activeRelayIds = fullRelays;
    orbMockGame.activeRelays = fullRelays;
    for (const fn of f2OrbProps.animators) fn(2.0, 0.6, 1.0);
    for (const fn of f3OrbProps.animators) fn(2.0, 0.6, 1.0);
    if (!ap2.visible || !ap3.visible) {
      throw new Error('Suite 219 / 319 Phase-Echo Apertures failed to appear when all 4 relays locked!');
    }
    f2OrbProps.group.updateMatrixWorld(true);
    const ap2Box = new THREE.Box3().setFromObject(ap2);
    const f3SoffitY = building.getFloorY('3', -115.0) - 0.24;
    if (ap2Box.max.y > f3SoffitY) {
      throw new Error(`Floor 2 orb219PhaseAperture top (${ap2Box.max.y.toFixed(2)}) exceeds Floor 3 soffit (${f3SoffitY.toFixed(2)})!`);
    }
    // Test live browser two-stage flow: 1st press zooms onto enlarged optical plate (observation first), 2nd press ([Space]) opens survey note
    orbMockGame.inspectState = { active: false };
    const zoomMsg = oc3.action(sound, orbMockGame);
    if (
      !zoomMsg.includes('OBSERVED IN MERIDIAN LENS') ||
      !orbDisc.has('orb_219_aperture_witnessed') ||
      orbPlate !== null ||
      oc3.inspectObj !== ap3
    ) {
      throw new Error(`Suite 319 Ocular failed to present enlarged optical plate before opening interpretation modal: ${zoomMsg}`);
    }
    orbMockGame.inspectState.active = true;
    const lockedMsg = oc3.action(sound, orbMockGame);
    if (
      !lockedMsg.includes('4/4 RELAYS') ||
      !orbPlate ||
      orbPlate.id !== 'orb_219_standing_wave_sightline_record' ||
      orbPlate.body.join(' ').includes('Sky-Gallery 321')
    ) {
      throw new Error(`Suite 319 Ocular survey note leaked Room 321 reference without lt_321_l4_subgoal: ${lockedMsg}`);
    }
    orbDisc.add('lt_321_l4_subgoal');
    oc3.action(sound, orbMockGame);
    if (!orbPlate.body.join(' ').includes('Sky-Gallery 321')) {
      throw new Error('Suite 319 Ocular survey note failed to link Room 321 cadence when lt_321_l4_subgoal is discovered!');
    }
    props.setpieces.activeRelayIds = new Set();

    // Verify Level A Room A7C CMU Pluto Rover Bayesian Occupancy-Grid Minigame (?v=145)
    const fAPropsPluto = props.builtFloors.get('A');
    const plutoItem = fAPropsPluto.interactables.find((it) => it.minigame && it.minigame.id === 'pluto_a7c');
    if (!plutoItem) {
      throw new Error('Missing pluto_a7c CMU Pluto Rover minigame in Level A Room A7C!');
    }
    const plutoDisc = new Set();
    let plutoOpenedLog = null;
    const plutoMockGame = {
      collab,
      travelerName: 'Verifier',
      recordDiscovery: (id) => {
        const fresh = !plutoDisc.has(id);
        plutoDisc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => plutoDisc.has(id),
      openLetterModal: (lt) => { plutoOpenedLog = lt; },
    };
    // 1) Naive North drive halts on 45° specular glass trap
    const northHalt = plutoItem.minigame.getControls(plutoMockGame).buttons[2].onClick(sound, plutoMockGame);
    if (!northHalt.includes('Specular Trap')) {
      throw new Error(`Expected Specular Trap halt on unverified North Gap, got: ${northHalt}`);
    }
    // 2) Aim at CENTER, verify planner vetoes driving before 34 cm stereo fusion
    for (let k = 0; k < 4; k++) {
      const c = plutoItem.minigame.getControls(plutoMockGame);
      if (c.buttons[0].label.includes('CENTER')) break;
      c.buttons[0].onClick(sound, plutoMockGame);
    }
    const centerVeto = plutoItem.minigame.getControls(plutoMockGame).buttons[2].onClick(sound, plutoMockGame);
    if (!centerVeto.includes('VETO')) {
      throw new Error(`Expected Bayesian planner veto on unfused Center Gap, got: ${centerVeto}`);
    }
    // 3) Engage FULL STEREO (34cm) on CENTER: verify raw measurement (no OPEN/BLOCKED spoiler) & single-sector calibration veto
    let stereoMsgC = '';
    for (let k = 0; k < 4; k++) {
      const c = plutoItem.minigame.getControls(plutoMockGame);
      if (c.buttons[1].label.includes('34cm')) break;
      stereoMsgC = c.buttons[1].onClick(sound, plutoMockGame);
    }
    if (/\b(OPEN|BLOCKED)\b/.test(stereoMsgC)) {
      throw new Error(`Pluto A7C stereo measurement leaked OPEN/BLOCKED verdict before inference: ${stereoMsgC}`);
    }
    const singleSectorVeto = plutoItem.minigame.getControls(plutoMockGame).buttons[2].onClick(sound, plutoMockGame);
    if (!singleSectorVeto.includes('CALIBRATION VETO')) {
      throw new Error(`Expected multi-sector calibration veto when only Center is measured, got: ${singleSectorVeto}`);
    }
    // 4) Compare against NORTH at 34cm (d=+14px vs d=0px), return to CENTER, verify meter < 0.90, then Drive C Corridor!
    for (let k = 0; k < 4; k++) {
      const c = plutoItem.minigame.getControls(plutoMockGame);
      if (c.buttons[0].label.includes('NORTH')) break;
      c.buttons[0].onClick(sound, plutoMockGame);
    }
    for (let k = 0; k < 4; k++) {
      const c = plutoItem.minigame.getControls(plutoMockGame);
      if (c.buttons[0].label.includes('CENTER')) break;
      c.buttons[0].onClick(sound, plutoMockGame);
    }
    if (plutoItem.minigame.getControls(plutoMockGame).meter.value >= 0.90) {
      throw new Error('Pluto A7C leaked winning meter score prior to [3] Drive Corridor!');
    }
    const driveWin = plutoItem.minigame.getControls(plutoMockGame).buttons[2].onClick(sound, plutoMockGame);
    if (
      !driveWin.includes('WAYPOINT LOCKED') ||
      !plutoDisc.has('pluto_a7c_sonar_log') ||
      !collab.getWorldEffect('pluto_a7c_aurora')?.active
    ) {
      throw new Error(`Pluto A7C failed to trigger pluto_a7c_aurora or unlock pluto_a7c_sonar_log: ${driveWin}`);
    }
    collab.effects?.clear?.();
    plutoItem.minigame.getControls(plutoMockGame).buttons[3].onClick(sound, plutoMockGame);
    if (!plutoOpenedLog || plutoOpenedLog.id !== 'pluto_a7c_custodian_occupancy_log') {
      throw new Error('Pluto A7C failed to open persistent VAX-11/780 Level-A Custodian Grid Dump!');
    }

    // Verify Floor 4 Room 434 Dual-Plate Blink Comparator & Brashear Refractor Target 5 L4 Sightline (?v=146)
    const f4Props434 = props.builtFloors.get('4');
    const blinkItem = f4Props434.interactables.find((it) => it.isBlink434);
    const brashearItem = f4Props434.interactables.find((it) => it.label === 'Slew Brashear Equatorial Refractor');
    if (!blinkItem || !brashearItem) {
      throw new Error('Missing Room 434 Brashear Blink Comparator or Equatorial Refractor interactable!');
    }
    const obsDisc = new Set();
    let obsJacket = null;
    const obsGame = {
      activeRelays: new Set(['relay_phil', 'relay_stat']),
      inspectState: { active: false },
      recordDiscovery: (id) => {
        const fresh = !obsDisc.has(id);
        obsDisc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => obsDisc.has(id),
      openLetterModal: (lt) => { obsJacket = lt; },
    };
    const blinkObsMsg = blinkItem.action(sound, obsGame);
    if (!blinkObsMsg.includes('OBSERVED ON BACKLIT GLASS NEGATIVES') || !obsDisc.has('brashear_434_blink_plates') || obsJacket !== null) {
      throw new Error(`Room 434 Blink Comparator failed observation-first flow: ${blinkObsMsg}`);
    }
    obsGame.inspectState.active = true;
    blinkItem.action(sound, obsGame);
    if (!obsJacket || obsJacket.id !== 'brashear_434_keeler_plate_envelope') {
      throw new Error('Room 434 Blink Comparator failed to open Keeler-IV Plate Jacket on second press!');
    }
    // Slew Brashear Refractor to Target 5 (L4) with 2/4 relays -> dark occultation only
    let l4DarkMsg = '';
    for (let s = 0; s < 6; s++) {
      const m = brashearItem.action(sound, obsGame);
      if (m.includes('TARGET 5')) { l4DarkMsg = m; break; }
    }
    if (!l4DarkMsg.includes('DARK OCCULTATION') || obsDisc.has('brashear_434_l4_silhouette')) {
      throw new Error(`Expected dark L4 occultation at 2/4 relays, got: ${l4DarkMsg}`);
    }
    // Activate all 4/4 relays and slew back around to Target 5 -> grazed silhouette & 13-pulse reply!
    obsGame.activeRelays = new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']);
    let l4LitMsg = '';
    for (let s = 0; s < 6; s++) {
      const m = brashearItem.action(sound, obsGame);
      if (m.includes('TARGET 5')) { l4LitMsg = m; break; }
    }
    if (!l4LitMsg.includes('GRAZED BY SUITE 219 RAY') || !l4LitMsg.includes('••••• · ••••• · •••') || !obsDisc.has('brashear_434_l4_silhouette')) {
      throw new Error(`Brashear Refractor Target 5 failed to resolve L4 silhouette at 4/4 relays: ${l4LitMsg}`);
    }

    // Verify Sub-Basement C Room C1 Orbital Separation Seismograph S-P Deconvolution Minigame (?v=147)
    const fCPropsSeismo = props.builtFloors.get('C');
    const seismoItem = fCPropsSeismo.interactables.find((it) => it.minigame && it.minigame.id === 'seismo_c1');
    if (!seismoItem) {
      throw new Error('Missing seismo_c1 Orbital Separation Seismograph minigame in Sub-Basement C Room C1!');
    }
    const seismoDisc = new Set();
    let seismoStrip = null;
    const seismoGame = {
      collab,
      travelerName: 'Verifier',
      recordDiscovery: (id) => {
        const fresh = !seismoDisc.has(id);
        seismoDisc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => seismoDisc.has(id),
      openLetterModal: (lt) => { seismoStrip = lt; },
    };
    // 1) West Buttress reports no brittle fracture
    const westFail = seismoItem.minigame.getControls(seismoGame).buttons[3].onClick(sound, seismoGame);
    if (!westFail.includes('NO BRITTLE FRACTURE')) {
      throw new Error(`Expected NO BRITTLE FRACTURE on West Buttress, got: ${westFail}`);
    }
    // 2) Switch to NORTH TUNNEL on coarse timebase -> rejected until MICRO 0.05s/div is inspected
    for (let k = 0; k < 4; k++) {
      const c = seismoItem.minigame.getControls(seismoGame);
      if (c.buttons[0].label.includes('NORTH')) break;
      c.buttons[0].onClick(sound, seismoGame);
    }
    const coarseReject = seismoItem.minigame.getControls(seismoGame).buttons[3].onClick(sound, seismoGame);
    if (!coarseReject.includes('TIMEBASE TOO COARSE')) {
      throw new Error(`Expected TIMEBASE TOO COARSE before 0.05s/div micro inspection, got: ${coarseReject}`);
    }
    // 3) Toggle to MICRO (0.05s/div) -> raw grid divisions reported without leaking "380"
    const microRead = seismoItem.minigame.getControls(seismoGame).buttons[1].onClick(sound, seismoGame);
    if (!microRead.includes('1.0 div') || !microRead.includes('5.0 div') || microRead.includes('380')) {
      throw new Error(`Unexpected micro-grid measurement readout on North Tunnel: ${microRead}`);
    }
    // 4) Select 380 ft Range Gate, verify zero pre-execution meter peaking >= 0.90, then Reconstruct Fracture!
    for (let k = 0; k < 5; k++) {
      const c = seismoItem.minigame.getControls(seismoGame);
      if (c.buttons[2].label.includes('380 ft')) break;
      c.buttons[2].onClick(sound, seismoGame);
    }
    if (seismoItem.minigame.getControls(seismoGame).meter.value >= 0.90) {
      throw new Error('Seismograph C-1 leaked winning meter score prior to [4] Reconstruct Fracture!');
    }
    const seismoWin = seismoItem.minigame.getControls(seismoGame).buttons[3].onClick(sound, seismoGame);
    if (
      !seismoWin.includes('380 FT GUILLOTINE LOCKED') ||
      !seismoDisc.has('seismo_c1_guillotine_trace') ||
      !collab.getWorldEffect('seismo_c1_bedrock')?.active
    ) {
      throw new Error(`Seismograph C-1 failed to trigger seismo_c1_bedrock or unlock seismo_c1_guillotine_trace: ${seismoWin}`);
    }
    collab.effects?.clear?.();
    seismoItem.minigame.getControls(seismoGame).buttons[4].onClick(sound, seismoGame);
    if (!seismoStrip || seismoStrip.id !== 'seismo_c1_guillotine_recoil_record') {
      throw new Error('Seismograph C-1 failed to open persistent T=0 Guillotine & Recoil Strip!');
    }

    // Verify Mezzanine B.5 Room B48 Hornbostel 2.65° Blueprint & Speaking-Tube Clinometer Lock (?v=148)
    const fB5Props48 = props.builtFloors.get('B.5');
    const bp48Item = fB5Props48.interactables.find((it) => it.isB48Blueprint);
    const tube48Item = fB5Props48.interactables.find((it) => it.label === 'Blow Pneumatic Speaking-Tube Whistle');
    if (!bp48Item || !tube48Item) {
      throw new Error('Missing Room B48 Hornbostel 2.65° Blueprint or Pneumatic Speaking-Tube interactable!');
    }
    const b48Disc = new Set();
    let b48Folio = null;
    const b48Game = {
      activeRelays: new Set(['relay_phil', 'relay_stat']),
      inspectState: { active: false },
      recordDiscovery: (id) => {
        const fresh = !b48Disc.has(id);
        b48Disc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => b48Disc.has(id),
      openLetterModal: (lt) => { b48Folio = lt; },
    };
    const bpObsMsg = bp48Item.action(sound, b48Game);
    if (!bpObsMsg.includes('OBSERVED ON 1914 CYANOTYPE') || !b48Disc.has('b48_hornbostel_blueprint') || b48Folio !== null) {
      throw new Error(`Room B48 Blueprint failed observation-first flow: ${bpObsMsg}`);
    }
    b48Game.inspectState.active = true;
    bp48Item.action(sound, b48Game);
    if (!b48Folio || b48Folio.id !== 'b48_watch_engineer_inclined_chord_folio') {
      throw new Error('Room B48 Blueprint failed to open Watch-Engineer Scaife-VII Folio on second press!');
    }
    const unalignedTube = tube48Item.action(sound, b48Game);
    if (b48Disc.has('b48_clinometer_equalized') || unalignedTube.includes('4/4 LOCK')) {
      throw new Error(`Room B48 Speaking Tube locked prematurely on 2/4 relays: ${unalignedTube}`);
    }
    b48Game.activeRelays = new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']);
    const alignedTube = tube48Item.action(sound, b48Game);
    if (!alignedTube.includes('4/4 LOCK') || !b48Disc.has('b48_clinometer_equalized')) {
      throw new Error(`Room B48 Speaking Tube failed to report 4/4 lock: ${alignedTube}`);
    }

    // Verify Floor 1 Room 140F Registrar Lamson Pneumatic-Tube Vault Minigame (?v=149)
    const f1PropsReg = props.builtFloors.get('1');
    const regItem = f1PropsReg.interactables.find((it) => it.minigame && it.minigame.id === 'registrar_140f');
    if (!regItem) {
      throw new Error('Missing registrar_140f Lamson Pneumatic Vault minigame in Floor 1 Room 140F!');
    }
    const regDisc = new Set();
    let regSlip = null;
    const regGame = {
      collab,
      travelerName: 'Verifier',
      recordDiscovery: (id) => {
        const fresh = !regDisc.has(id);
        regDisc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => regDisc.has(id),
      openLetterModal: (lt) => { regSlip = lt; },
    };
    // 1) Initial T2 (21.4 PSI) rebounds off evacuation-capped basket
    const capRebound = regItem.minigame.getControls(regGame).buttons[2].onClick(sound, regGame);
    if (!capRebound.includes('DEAD-HEAD GATE REBOUND')) {
      throw new Error(`Expected DEAD-HEAD GATE REBOUND on capped T2 trunk, got: ${capRebound}`);
    }
    // 2) Select T1 (BH 161F · 0.0 PSI) -> Vacuum Safety Pawl Interlock
    for (let k = 0; k < 5; k++) {
      const c = regItem.minigame.getControls(regGame);
      if (c.buttons[0].label.includes('T1')) break;
      c.buttons[0].onClick(sound, regGame);
    }
    const vacLock = regItem.minigame.getControls(regGame).buttons[2].onClick(sound, regGame);
    if (!vacLock.includes('VACUUM SAFETY PAWL')) {
      throw new Error(`Expected VACUUM SAFETY PAWL on vented T1 (161F), got: ${vacLock}`);
    }
    // 3) Select T4 (PH 321 · 11.5 PSI draw, +2 floors), verify 11.5 PSI regulator bounces off arrestor (anti-matching check!)
    for (let k = 0; k < 5; k++) {
      const c = regItem.minigame.getControls(regGame);
      if (c.buttons[0].label.includes('T4')) break;
      c.buttons[0].onClick(sound, regGame);
    }
    for (let k = 0; k < 5; k++) {
      const c = regItem.minigame.getControls(regGame);
      if (c.buttons[1].label.includes('11.5 PSI')) break;
      c.buttons[1].onClick(sound, regGame);
    }
    const overBounce = regItem.minigame.getControls(regGame).buttons[2].onClick(sound, regGame);
    if (!overBounce.includes('FELT ARRESTOR REBOUND')) {
      throw new Error(`Expected FELT ARRESTOR REBOUND on 11.5 PSI over-pressure decoy, got: ${overBounce}`);
    }
    // 4) Set Boyle launch head 4.0 + 2.5*2 = 9.0 PSI, verify meter < 0.90 prior to shot, then Fire!
    for (let k = 0; k < 5; k++) {
      const c = regItem.minigame.getControls(regGame);
      if (c.buttons[1].label.includes('9.0 PSI')) break;
      c.buttons[1].onClick(sound, regGame);
    }
    if (regItem.minigame.getControls(regGame).meter.value >= 0.90) {
      throw new Error('Registrar 140F leaked winning meter score prior to [3] Fire Pneumatic Capsule!');
    }
    const regWin = regItem.minigame.getControls(regGame).buttons[2].onClick(sound, regGame);
    if (
      !regWin.includes('9.0 PSI BOYLE HEAD') ||
      !regDisc.has('registrar_140f_charter_slip') ||
      !collab.getWorldEffect('registrar_140f_parchment')?.active
    ) {
      throw new Error(`Registrar 140F failed to trigger registrar_140f_parchment or unlock registrar_140f_charter_slip: ${regWin}`);
    }
    collab.effects?.clear?.();
    regItem.minigame.getControls(regGame).buttons[3].onClick(sound, regGame);
    if (!regSlip || regSlip.id !== 'registrar_140f_twin_campus_custody_slip') {
      throw new Error('Registrar 140F failed to open persistent Form 140-R Twin-Campus Custody Slip!');
    }

    // Verify Floor 2 Room 208D John Miller Two-Automaton Legal Pad & Non-Spoiling Discovery-Reactive Dialogue (?v=150)
    const f2Props208 = props.builtFloors.get('2');
    const millerPadItem = f2Props208.interactables.find((it) => it.isMiller208DPad);
    const millerTalkItem = f2Props208.interactables.find((it) => it.label === 'Talk to John Miller');
    if (!millerPadItem || !millerTalkItem) {
      throw new Error('Missing Room 208D John Miller Legal Pad or Talk to John Miller interactable!');
    }
    const mDisc = new Set();
    let mPaper = null;
    const mGame = {
      activeRelays: new Set(['relay_phil', 'relay_stat']),
      inspectState: { active: false },
      recordDiscovery: (id) => {
        const fresh = !mDisc.has(id);
        mDisc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => mDisc.has(id),
      openLetterModal: (lt) => { mPaper = lt; },
    };
    const padObs = millerPadItem.action(sound, mGame);
    if (!padObs.includes('OBSERVED ON CANARY LEGAL PAD') || !mDisc.has('miller_208d_automaton_pad') || mPaper !== null) {
      throw new Error(`Room 208D Legal Pad failed observation-first flow: ${padObs}`);
    }
    mGame.inspectState.active = true;
    millerPadItem.action(sound, mGame);
    if (!mPaper || mPaper.id !== 'miller_208d_coupled_automata_working_paper') {
      throw new Error('Room 208D Legal Pad failed to open Miller Working Paper Draft on second press!');
    }
    const preTalk = millerTalkItem.action(sound, mGame);
    if (mDisc.has('miller_208d_coop_verified') || preTalk.includes('D-major chord')) {
      throw new Error(`John Miller reacted prematurely to 4/4 relays when only 2/4 were active: ${preTalk}`);
    }
    mGame.activeRelays = new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']);
    const coopTalk1 = millerTalkItem.action(sound, mGame);
    const coopTalk2 = millerTalkItem.action(sound, mGame);
    if (!coopTalk1.includes('D-major chord') || !mDisc.has('miller_208d_coop_verified') || coopTalk2.includes('Brashear projection glass')) {
      throw new Error(`John Miller failed 4/4 reaction or leaked unvisited Room 434 discovery: ${coopTalk1} / ${coopTalk2}`);
    }
    mDisc.add('brashear_434_l4_silhouette');
    let saw434Line = false;
    for (let k = 0; k < 12; k++) {
      if (millerTalkItem.action(sound, mGame).includes('Brashear projection glass')) {
        saw434Line = true;
        break;
      }
    }
    if (!saw434Line) {
      throw new Error('John Miller failed to acknowledge discovered brashear_434_l4_silhouette!');
    }

    // Verify Floor 2 Room 222D MONIAC-IX Hydraulic Flow-Conservation Minigame (C05 & C09)!
    const f2PropsMon = props.builtFloors.get('2');
    const moniacItem = f2PropsMon.interactables.find(
      (it) => it.minigame && it.minigame.id === 'moniac_222d' && it.label === 'Operate Giant Water-Powered Computer'
    );
    if (!moniacItem) {
      throw new Error('Missing moniac_222d Close-Up Inspection minigame in Floor 2 Room 222D!');
    }
    const monDisc = new Set();
    let monOpenedSlip = null;
    const monGame = {
      collab,
      travelerName: 'Verifier',
      inspectState: { active: false },
      recordDiscovery: (id) => {
        const fresh = !monDisc.has(id);
        monDisc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => monDisc.has(id),
      openLetterModal: (lt) => { monOpenedSlip = lt; },
    };
    // Initial E press outside Close-Up Inspection gives welcome prompt without firing latch failure
    const monIntro = moniacItem.action(sound, monGame);
    if (!monIntro.includes('MONIAC-IX FLUIDIC INTEGRATOR') || monIntro.includes('UNPROBED MANIFOLD')) {
      throw new Error(`Unexpected initial E intro on MONIAC-IX: ${monIntro}`);
    }
    monGame.inspectState.active = true;
    // Blind latch before probing CH-B & CH-C must be rejected
    const unprobedRes = moniacItem.minigame.getControls(monGame).buttons[3].onClick(sound, monGame);
    if (!unprobedRes.includes('UNPROBED MANIFOLD LINES')) {
      throw new Error(`Expected unprobed manifold interlock on MONIAC-IX, got: ${unprobedRes}`);
    }
    // Probe CH-B (+5.5 L/min) & CH-C (-4.0 L/min) and ensure raw L/min readouts contain zero spoilers
    const p1 = moniacItem.minigame.getControls(monGame).buttons[0].onClick(sound, monGame);
    const p2 = moniacItem.minigame.getControls(monGame).buttons[0].onClick(sound, monGame);
    if (!p1.includes('+5.5 L/min') || !p2.includes('-4.0 L/min') || /OPEN|BLOCKED|CORRECT|SOLVED/i.test(p1 + p2)) {
      throw new Error(`MONIAC-IX Venturi Probe failed raw C05 readout check: ${p1} / ${p2}`);
    }
    // Test Trap Pair (G = 5.0 L/min, T = 1.5 L/min -> H_eq = 5.0 dm, but T < 3.0 L/min causes Savings cavitation!)
    while (!moniacItem.minigame.getControls(monGame).buttons[1].label.includes('5.0')) {
      moniacItem.minigame.getControls(monGame).buttons[1].onClick(sound, monGame);
    }
    while (!moniacItem.minigame.getControls(monGame).buttons[2].label.includes('1.5')) {
      moniacItem.minigame.getControls(monGame).buttons[2].onClick(sound, monGame);
    }
    const trapRes = moniacItem.minigame.getControls(monGame).buttons[3].onClick(sound, monGame);
    if (!trapRes.includes('MODIGLIANI SAVINGS CAVITATION') || monDisc.has('moniac_222d_gsia_memo')) {
      throw new Error(`Expected Modigliani Savings cavitation trap at (5.0, 1.5), got: ${trapRes}`);
    }
    // Set unique dual-constraint solution (G = 6.5 L/min, T = 3.0 L/min) and verify zero pre-execution meter peaking (< 0.90)
    while (!moniacItem.minigame.getControls(monGame).buttons[1].label.includes('6.5')) {
      moniacItem.minigame.getControls(monGame).buttons[1].onClick(sound, monGame);
    }
    while (!moniacItem.minigame.getControls(monGame).buttons[2].label.includes('3.0')) {
      moniacItem.minigame.getControls(monGame).buttons[2].onClick(sound, monGame);
    }
    const preSolveCtrls = moniacItem.minigame.getControls(monGame);
    if (preSolveCtrls.meter.value >= 0.90 || preSolveCtrls.meter.good) {
      throw new Error(`MONIAC-IX leaked solution via pre-execution meter (${preSolveCtrls.meter.value})!`);
    }
    const solveRes = preSolveCtrls.buttons[3].onClick(sound, monGame);
    const fxAqua = collab.getWorldEffect('moniac_222d_aquamarine');
    if (!solveRes.includes('EQUILIBRIUM LOCKED') || !fxAqua?.active || !monDisc.has('moniac_222d_gsia_memo')) {
      throw new Error(`MONIAC-IX failed to trigger moniac_222d_aquamarine or unlock moniac_222d_gsia_memo: ${solveRes}`);
    }
    // Clear shared collab effects to verify personal 1955 GSIA drum memo remains accessible (strict C09)
    collab.effects?.clear?.();
    const afterExpiryBtns = moniacItem.minigame.getControls(monGame).buttons;
    const slipBtn = afterExpiryBtns.find((b) => b.label.includes('1955 GSIA Slip'));
    if (!slipBtn) {
      throw new Error('Personal 1955 GSIA Slip button [5] disappeared when shared collab timer expired!');
    }
    slipBtn.onClick(sound, monGame);
    if (!monOpenedSlip || monOpenedSlip.id !== 'moniac_222d_gsia_stabilization_memo') {
      throw new Error(`Expected moniac_222d_gsia_stabilization_memo modal, got ${monOpenedSlip?.id}`);
    }

    // Verify Mode A Narrative Ch. 6: Basement B Room B6 Hyperfine Standing-Wave Slate, Dual-Chronometer Lock & BH 161D Slave Clock!
    const fbPropsB6 = props.builtFloors.get('B');
    const b6SlateItem = fbPropsB6.interactables.find((it) => it.isB6HyperfineSlate);
    const b6ClockDesk = fbPropsB6.interactables.find(
      (it) => it.label === 'Compare Dual Hyperfine Master Chronometers (B6 ↔ BH 161D)'
    );
    const f1SlaveClock = f1Props.interactables.find(
      (it) => it.label === 'Inspect Lounge Secondary Wall-Clock & Coax Tap (B6-E)'
    );
    if (!b6SlateItem || !b6ClockDesk || !f1SlaveClock) {
      throw new Error('Missing Narrative Ch. 6 B6 Hyperfine Slate, Dual-Chronometer Desk, or BH 161D Slave Clock!');
    }
    const b6Disc = new Set();
    let b6LogOpened = null;
    const b6Game = {
      activeRelays: new Set(['relay_phil', 'relay_stat']),
      inspectState: { active: false },
      recordDiscovery: (id) => {
        const fresh = !b6Disc.has(id);
        b6Disc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => b6Disc.has(id),
      openLetterModal: (lt) => { b6LogOpened = lt; },
    };
    // Before visiting B6, BH 161D slave clock reports pure observable details without spoiling Estermann & Simpson's log
    const pre161D = f1SlaveClock.action(sound, b6Game);
    if (!pre161D.includes('OBSERVED ON LOUNGE SLAVE CLOCK') || pre161D.includes('Estermann & Simpson') || b6Disc.has('b6_161d_clock_reconciled')) {
      throw new Error(`BH 161D Slave Clock spoiled B6 log before B6 visit: ${pre161D}`);
    }
    // Dual-Chronometer Comparator at 2/4 relays shows lag/dispersion without prematurely logging equalization
    const preB6Cmp = b6ClockDesk.action(sound, b6Game);
    if (!preB6Cmp.includes('2/4 RELAYS ACTIVE') || b6Disc.has('b6_chronometer_equalized')) {
      throw new Error(`B6 Dual-Chronometer equalized prematurely at 2/4 relays: ${preB6Cmp}`);
    }
    // Two-stage observation-first flow on B6 Hyperfine Standing-Wave Slate
    const b6Obs = b6SlateItem.action(sound, b6Game);
    if (!b6Obs.includes('OBSERVED ON HYPERFINE CAVITY SLATE') || !b6Disc.has('b6_hyperfine_lag_plate') || b6LogOpened !== null) {
      throw new Error(`B6 Hyperfine Slate failed observation-first stage: ${b6Obs}`);
    }
    b6Game.inspectState.active = true;
    b6SlateItem.action(sound, b6Game);
    if (!b6LogOpened || b6LogOpened.id !== 'b6_simpson_hyperfine_group_delay_log') {
      throw new Error(`Expected b6_simpson_hyperfine_group_delay_log on second press, got ${b6LogOpened?.id}`);
    }
    // Align all 4/4 relays -> B6 Dual-Chronometer equalizes to Δt = 0.000 s & BH 161D Slave Clock reconciles sightline!
    b6Game.activeRelays = new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']);
    const eqB6Cmp = b6ClockDesk.action(sound, b6Game);
    if (!eqB6Cmp.includes('Δt = 0.000 s') || !b6Disc.has('b6_chronometer_equalized')) {
      throw new Error(`B6 Dual-Chronometer failed to equalize at 4/4 relays: ${eqB6Cmp}`);
    }
    const post161D = f1SlaveClock.action(sound, b6Game);
    if (!post161D.includes('MATCHED TO PORTER B6 LOG') || !b6Disc.has('b6_161d_clock_reconciled')) {
      throw new Error(`BH 161D Slave Clock failed to reconcile after B6 discovery: ${post161D}`);
    }

    // Verify Mode B Minigame #10: Floor 3 Room 332P Dodge Mirror Tachistoscope & Just-Carpenter Chronometry (C05 & C09)!
    const f3PropsTach = props.builtFloors.get('3');
    const tachItem = f3PropsTach.interactables.find(
      (it) => it.minigame && it.minigame.id === 'tachisto_332p' && it.label === 'Flash Tachistoscope & Log Saccade'
    );
    if (!tachItem) {
      throw new Error('Missing tachisto_332p Close-Up Inspection minigame in Floor 3 Room 332P!');
    }
    const tachDisc = new Set();
    let tachSlipOpened = null;
    const tachGame = {
      collab,
      travelerName: 'Verifier',
      inspectState: { active: false },
      recordDiscovery: (id) => {
        const fresh = !tachDisc.has(id);
        tachDisc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => tachDisc.has(id),
      openLetterModal: (lt) => { tachSlipOpened = lt; },
    };
    const tachIntro = tachItem.action(sound, tachGame);
    if (!tachIntro.includes('DODGE MIRROR TACHISTOSCOPE') || tachIntro.includes('CHIRAL ENANTIOMORPH')) {
      throw new Error(`Unexpected initial E intro on Room 332P Tachistoscope: ${tachIntro}`);
    }
    tachGame.inspectState.active = true;
    // Card A (60 deg, RT = 840 ms) is an 840 ms anti-decoy chiral mirror pair (expected 630 ms, +210 ms parity penalty)
    const cardARes = tachItem.minigame.getControls(tachGame).buttons[2].onClick(sound, tachGame);
    if (!cardARes.includes('CHIRAL ENANTIOMORPH REJECTION') || tachDisc.has('tachisto_332p_chunking_slip')) {
      throw new Error(`Expected chiral mirror rejection on Card A (60 deg, 840 ms), got: ${cardARes}`);
    }
    // Step to Card B (140 deg, RT = 610 ms << 910 ms anticipatory guess) and verify raw C05 drum readout has zero spoilers
    const stepB = tachItem.minigame.getControls(tachGame).buttons[0].onClick(sound, tachGame);
    if (/MIRROR|SAME|VALID|CORRECT|OPEN|BLOCKED/i.test(stepB)) {
      throw new Error(`Tachistoscope drum readout leaked spoiler label: ${stepB}`);
    }
    const cardBRes = tachItem.minigame.getControls(tachGame).buttons[2].onClick(sound, tachGame);
    if (!cardBRes.includes('ANTICIPATORY MOTOR GUESS')) {
      throw new Error(`Expected anticipatory guess rejection on Card B, got: ${cardBRes}`);
    }
    // Step to Card C (120 deg, RT = 840 ms = 420 + 3.5*120), test wrong shutter 160 ms, then arm 100 ms (= 40 + 0.5*120)
    tachItem.minigame.getControls(tachGame).buttons[0].onClick(sound, tachGame);
    const badGateRes = tachItem.minigame.getControls(tachGame).buttons[2].onClick(sound, tachGame);
    if (!badGateRes.includes('SHUTTER GATE MISMATCH')) {
      throw new Error(`Expected shutter gate mismatch at 160 ms on Card C, got: ${badGateRes}`);
    }
    while (!tachItem.minigame.getControls(tachGame).buttons[1].label.includes('100 ms')) {
      tachItem.minigame.getControls(tachGame).buttons[1].onClick(sound, tachGame);
    }
    const preTachCtrls = tachItem.minigame.getControls(tachGame);
    if (preTachCtrls.meter.value >= 0.90 || preTachCtrls.meter.good) {
      throw new Error(`Tachistoscope leaked solution via pre-execution meter (${preTachCtrls.meter.value})!`);
    }
    const tachSolveRes = preTachCtrls.buttons[2].onClick(sound, tachGame);
    const fxIndigo = collab.getWorldEffect('tachisto_332p_indigo');
    if (!tachSolveRes.includes('TACHISTOSCOPE CERTIFIED') || !fxIndigo?.active || !tachDisc.has('tachisto_332p_chunking_slip')) {
      throw new Error(`Tachistoscope failed to trigger tachisto_332p_indigo or record discovery: ${tachSolveRes}`);
    }
    // Clear shared collab effects to verify personal 1973 protocol slip [4] remains readable (strict C09)
    collab.effects?.clear?.();
    const postTachBtns = tachItem.minigame.getControls(tachGame).buttons;
    const pSlipBtn = postTachBtns.find((b) => b.label.includes('1973 Slip'));
    if (!pSlipBtn) {
      throw new Error('Personal 1973 Slip button [4] vanished when shared collab timer expired!');
    }
    pSlipBtn.onClick(sound, tachGame);
    if (!tachSlipOpened || tachSlipOpened.id !== 'tachisto_332p_perceptual_chunking_slip') {
      throw new Error(`Expected tachisto_332p_perceptual_chunking_slip modal, got ${tachSlipOpened?.id}`);
    }

    // Verify Mode A Narrative Ch. 7: Level A Room A27B 03:30 Polishing Trolley & 1914 Frahm 4-Relay Vibrating-Reed Trunk Board!
    const faPropsA27 = props.builtFloors.get('A');
    const a27Cart = faPropsA27.interactables.find((it) => it.isA27BPolishingCart);
    const a27Frahm = faPropsA27.interactables.find((it) => it.isA27BFrahmBoard);
    if (!a27Cart || !a27Frahm) {
      throw new Error('Missing Narrative Ch. 7 Room A27B Polishing Trolley or Frahm Vibrating-Reed Trunk Board on Level A!');
    }
    const a27Disc = new Set();
    let a27OrderOpened = null;
    const a27Game = {
      activeRelays: new Set(['relay_phil', 'relay_eng']),
      inspectState: { active: false },
      recordDiscovery: (id) => {
        const fresh = !a27Disc.has(id);
        a27Disc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => a27Disc.has(id),
      openLetterModal: (lt) => { a27OrderOpened = lt; },
    };
    // Two-stage observation-first inspection on the 03:30 Polishing Trolley
    const cartObs = a27Cart.action(sound, a27Game);
    if (!cartObs.includes('OBSERVED ON ACOUSTIC SERVICE TROLLEY') || !a27Disc.has('a27b_polishing_docket') || a27OrderOpened !== null) {
      throw new Error(`Room A27B Polishing Cart failed observation-first stage: ${cartObs}`);
    }
    a27Game.inspectState.active = true;
    a27Cart.action(sound, a27Game);
    if (!a27OrderOpened || a27OrderOpened.id !== 'a27b_mestrovic_quarterly_tine_docket') {
      throw new Error(`Expected a27b_mestrovic_quarterly_tine_docket on second press, got ${a27OrderOpened?.id}`);
    }
    // Frahm Vibrating-Reed Board reports exact live ringing vs. motionless relay rooms before 4/4, and logs discovery at 4/4
    const partialReed = a27Frahm.action(sound, a27Game);
    if (
      !partialReed.includes('2/4 REEDS OSCILLATING') ||
      !partialReed.includes('Still motionless: F#4 (FL 1 · PH 132), D5 (FL 2 · BH 254)') ||
      a27Disc.has('a27b_reed_board_complete')
    ) {
      throw new Error(`Frahm Reed Board failed partial relay reporting: ${partialReed}`);
    }
    a27Game.activeRelays = new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']);
    const fullReed = a27Frahm.action(sound, a27Game);
    if (!fullReed.includes('4/4 REEDS IN D-MAJOR PHASE') || !a27Disc.has('a27b_reed_board_complete')) {
      throw new Error(`Frahm Reed Board failed 4/4 phase completion: ${fullReed}`);
    }

    // Verify Mode B Minigame #11: Basement B Room B7 Harold A. Thomas Hydraulic Flume Belanger Jump (C05 & C09)!
    const fbPropsFlume = props.builtFloors.get('B');
    const flumeItem = fbPropsFlume.interactables.find(
      (it) => it.minigame && it.minigame.id === 'flume_b7' && it.label === 'Release Hydraulic Flood-Wave Gate'
    );
    if (!flumeItem) {
      throw new Error('Missing flume_b7 Close-Up Inspection minigame in Basement B Room B7!');
    }
    const flumeDisc = new Set();
    let flumeNoteOpened = null;
    const flumeGame = {
      collab,
      travelerName: 'Verifier',
      inspectState: { active: false },
      recordDiscovery: (id) => {
        const fresh = !flumeDisc.has(id);
        flumeDisc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => flumeDisc.has(id),
      openLetterModal: (lt) => { flumeNoteOpened = lt; },
    };
    const flumeIntro = flumeItem.action(sound, flumeGame);
    if (!flumeIntro.includes('HAROLD A. THOMAS HYDRAULICS FLUME') || flumeIntro.includes('UNMEASURED')) {
      throw new Error(`Unexpected initial E intro on Room B7 Thomas Flume: ${flumeIntro}`);
    }
    flumeGame.inspectState.active = true;
    // Blind flood-gate release before dropping hook-gauge must trigger interlock
    const unmeasRes = flumeItem.minigame.getControls(flumeGame).buttons[3].onClick(sound, flumeGame);
    if (!unmeasRes.includes('UNMEASURED CHUTE TOE')) {
      throw new Error(`Expected unmeasured chute toe interlock on Thomas Flume, got: ${unmeasRes}`);
    }
    // Step to 2.4% (y1 = 3.0 cm, Fr1 = 2.5 oscillating jump trap even at conjugate y2 = 9.2 cm!)
    flumeItem.minigame.getControls(flumeGame).buttons[0].onClick(sound, flumeGame);
    const probe24 = flumeItem.minigame.getControls(flumeGame).buttons[1].onClick(sound, flumeGame);
    if (!probe24.includes('y_1 = 3.0 cm') || !probe24.includes('Fr_1 = 2.5') || /VALID|INVALID|CORRECT|SOLVED|WEAK/i.test(probe24)) {
      throw new Error(`Thomas Flume hook-gauge leaked spoiler or wrong measurement: ${probe24}`);
    }
    const oscTrapRes = flumeItem.minigame.getControls(flumeGame).buttons[3].onClick(sound, flumeGame);
    if (!oscTrapRes.includes('UNSTEADY FROUDE REGIME') || flumeDisc.has('flume_b7_flood_commission_memo')) {
      throw new Error(`Expected oscillating Froude trap at 2.4% / 9.2 cm, got: ${oscTrapRes}`);
    }
    // Step to 5.2% (y1 = 2.0 cm, Fr1 = 6.0 -> 1 + 8*36 = 289 -> sqrt = 17 -> y2 = 16.0 cm), test swept-out at 9.2 cm, then lock 16.0 cm!
    flumeItem.minigame.getControls(flumeGame).buttons[0].onClick(sound, flumeGame);
    flumeItem.minigame.getControls(flumeGame).buttons[1].onClick(sound, flumeGame);
    const sweptRes = flumeItem.minigame.getControls(flumeGame).buttons[3].onClick(sound, flumeGame);
    if (!sweptRes.includes('SWEPT OFF APRON')) {
      throw new Error(`Expected swept-out jump at 9.2 cm on Fr_1 = 6.0 chute, got: ${sweptRes}`);
    }
    while (!flumeItem.minigame.getControls(flumeGame).buttons[2].label.includes('16.0 cm')) {
      flumeItem.minigame.getControls(flumeGame).buttons[2].onClick(sound, flumeGame);
    }
    const preFlumeCtrls = flumeItem.minigame.getControls(flumeGame);
    if (preFlumeCtrls.meter.value >= 0.90 || preFlumeCtrls.meter.good) {
      throw new Error(`Thomas Flume leaked solution via pre-execution meter (${preFlumeCtrls.meter.value})!`);
    }
    const flumeSolveRes = preFlumeCtrls.buttons[3].onClick(sound, flumeGame);
    const fxRiver = collab.getWorldEffect('flume_b7_riverglass');
    if (!flumeSolveRes.includes('STATIONARY HYDRAULIC JUMP LOCKED') || !fxRiver?.active || !flumeDisc.has('flume_b7_flood_commission_memo')) {
      throw new Error(`Thomas Flume failed to trigger flume_b7_riverglass or record discovery: ${flumeSolveRes}`);
    }
    // Clear shared collab effects to verify personal 1936 Thomas Note [5] remains readable (strict C09)
    collab.effects?.clear?.();
    const postFlumeBtns = flumeItem.minigame.getControls(flumeGame).buttons;
    const fNoteBtn = postFlumeBtns.find((b) => b.label.includes('1936 Thomas Note'));
    if (!fNoteBtn) {
      throw new Error('Personal 1936 Thomas Note button [5] vanished when shared collab timer expired!');
    }
    fNoteBtn.onClick(sound, flumeGame);
    if (!flumeNoteOpened || flumeNoteOpened.id !== 'flume_b7_harold_thomas_flood_memo') {
      throw new Error(`Expected flume_b7_harold_thomas_flood_memo modal, got ${flumeNoteOpened?.id}`);
    }
  }
  // Verify clear walkable route from 161D spawn -> east door -> Suite 161 -> Grand East Atrium (176)!
  const routePts = [
    [spawnX, spawnZ],
    [149.60, -16.25],
    [151.35, -16.25],
    [151.35, -10.75],
    [147.55, -10.75],
    [147.55, -5.00],
  ];
  for (let i = 0; i < routePts.length - 1; i++) {
    const [ax, az] = routePts[i];
    const [bx, bz] = routePts[i + 1];
    const stepChk = checkWalkableSegment('1', ax, az, bx, bz, 0.20);
    if (!stepChk.ok) {
      throw new Error(`Grad Lounge -> East Atrium walk blocked on segment ${i} at (${stepChk.x?.toFixed(2)}, ${stepChk.z?.toFixed(2)})!`);
    }
  }
  const highlightSpots = [
    ['3', '380', -103.51, -8.25],
    ['2', '278', -111.40, -2.50],
    ['2', '222D', -70.00, 35.28],
    ['2', '208D', -77.66, 37.73],
    ['B.5', 'B50', -102.60, -27.33],
    ['A', 'A7C', -153.60, 35.30],
    ['4', '446H', 90.01, 3.41],
  ];
  for (const [fid, expectedRoom, hx, hz] of highlightSpots) {
    const rm = building.findRoomAt(fid, hx, hz);
    if (!rm || rm.id !== expectedRoom) {
      throw new Error(`Highlight jump (${fid}, ${hx}, ${hz}) landed in ${rm?.id || 'null'}, expected ${expectedRoom}!`);
    }
    if (fid !== '3') {
      const clr = checkWalkableSegment(fid, hx, hz, hx, hz, 0.25);
      if (!clr.ok) {
        throw new Error(`Highlight jump (${fid} ${expectedRoom}) collides with wall/prop collider!`);
      }
    }
  }

  // Verify ?v=156 Anti-Flicker & Canvas Text-Overflow Regressions:
  // 1) Room 161 / BH 161F Clark Glymour Quarantine Clipboard must sit strictly proud of Room 161's x=152.313 south-jamb plaster wall!
  {
    const f1Group = props.builtFloors.get('1').group;
    f1Group.updateMatrixWorld(true);
    let glymourBoard = null;
    f1Group.traverse((o) => {
      if (o.name === 'philosophy161FAsteroidBreach') glymourBoard = o;
    });
    if (!glymourBoard) {
      throw new Error('Missing philosophy161FAsteroidBreach group on Floor 1!');
    }
    const wp = new THREE.Vector3();
    let foundClipboardSheet = false;
    let foundClipboardBack = false;
    glymourBoard.traverse((m) => {
      if (!m.isMesh || !m.geometry) return;
      m.getWorldPosition(wp);
      if (wp.y > 2.8 && wp.y < 3.4 && wp.z < -13.9 && wp.z > -14.3) {
        if (m.geometry.type === 'PlaneGeometry' && Math.abs((m.geometry.parameters?.width || 0) - 0.33) < 0.025) {
          foundClipboardSheet = true;
          if (wp.x > 152.295 || !m.material?.polygonOffset) {
            throw new Error(`Room 161/161F Glymour clipboard sheet too close to x=152.313 wall or missing polygonOffset (x=${wp.x.toFixed(4)})!`);
          }
        }
        if (m.geometry.type === 'BoxGeometry' && Math.abs((m.geometry.parameters?.height || 0) - 0.48) < 0.025) {
          foundClipboardBack = true;
          if (wp.x + (m.geometry.parameters.width || 0) * 0.5 > 152.308) {
            throw new Error(`Room 161/161F Glymour clipboard wooden backing buried in x=152.313 wall (x=${wp.x.toFixed(4)})!`);
          }
        }
      }
    });
    if (!foundClipboardSheet || !foundClipboardBack) {
      throw new Error('Could not locate Room 161/161F Clark Glymour clipboard sheet or backing mesh!');
    }

    // 2) Across all 8 floors, 0 vertical PlaneGeometry prop decals may sit within < 4mm of a parallel building wall without polygonOffset!
    const vN = new THREE.Vector3(), wPos = new THREE.Vector3(), wQuat = new THREE.Quaternion();
    for (const fid of ALL_FLOORS) {
      const flObj = world.floors.find((f) => f.id === fid);
      const pGrp = props.builtFloors.get(fid).group;
      pGrp.updateMatrixWorld(true);
      pGrp.traverseVisible((m) => {
        if (!m.isMesh || m.geometry?.type !== 'PlaneGeometry') return;
        const mat = Array.isArray(m.material) ? m.material[0] : m.material;
        if (mat?.polygonOffset && mat.polygonOffsetFactor < 0) return;
        if (mat?.transparent && (mat.opacity ?? 1) < 0.35) return;
        m.getWorldPosition(wPos);
        m.getWorldQuaternion(wQuat);
        vN.set(0, 0, 1).applyQuaternion(wQuat);
        if (Math.abs(vN.y) > 0.35) return; // check vertical wall-mounted planes
        for (const r of flObj.rooms) {
          for (const e of (r.edges || [])) {
            if (wPos.x < Math.min(e.x1, e.x2) - 0.25 || wPos.x > Math.max(e.x1, e.x2) + 0.25) continue;
            if (wPos.z < Math.min(e.z1, e.z2) - 0.25 || wPos.z > Math.max(e.z1, e.z2) + 0.25) continue;
            const dot = Math.abs(vN.x * e.nx + vN.z * e.nz);
            if (dot < 0.96) continue;
            const signedDist = Math.abs((wPos.x - e.x1) * e.nx + (wPos.z - e.z1) * e.nz);
            if (signedDist < 0.004) {
              throw new Error(`Unguarded PlaneGeometry prop within ${(signedDist * 1000).toFixed(2)}mm of wall on Floor ${fid} Room ${r.id} at (${wPos.x.toFixed(2)}, ${wPos.z.toFixed(2)})!`);
            }
          }
        }
      });
    }

    // 3) Verify Mode A Narrative Ch. 8 (?v=157): Floor 3 Suite 319 Six-Pen Harmonic Chronograph & Room 319H Quorum Table + Condorcet Slate!
    const f3PropsCh8 = props.builtFloors.get('3');
    const chrono319 = f3PropsCh8.interactables.find((it) => it.is319Chronograph);
    const quorum319H = f3PropsCh8.interactables.find((it) => it.is319HQuorumTable);
    if (!chrono319 || !quorum319H) {
      throw new Error('Missing Narrative Ch. 8 Suite 319 Six-Pen Chronograph or Room 319H Quorum Table on Floor 3!');
    }
    // Verify north traffic corridor in 319H (380 <-> 319 <-> 380C) remains completely unobstructed
    for (const [ax, az, bx, bz] of [
      [-103.64, -4.95, -103.64, -3.20],
      [-103.64, -3.20, -106.10, -2.33],
      [-103.64, -3.80, -99.10, -4.43],
    ]) {
      if (!checkWalkableSegment('3', ax, az, bx, bz, 0.20).ok) {
        throw new Error(`Room 319H traffic corridor obstructed on (${ax},${az}) -> (${bx},${bz})!`);
      }
    }
    const ch8Disc = new Set();
    let ch8Modal = null;
    const ch8Game = {
      activeRelays: new Set(['relay_phil', 'relay_stat']),
      inspectState: { active: false },
      recordDiscovery: (id) => {
        const fresh = !ch8Disc.has(id);
        ch8Disc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => ch8Disc.has(id),
      openLetterModal: (lt) => { ch8Modal = lt; },
    };
    // Two-stage observation-first check on Room 319H Quorum Table
    const qObs = quorum319H.action(sound, ch8Game);
    if (!qObs.includes('OBSERVED ON 319H QUORUM TABLE') || !ch8Disc.has('quorum_319h_ballot_plate') || ch8Modal !== null) {
      throw new Error(`Room 319H Quorum Table failed observation-first stage: ${qObs}`);
    }
    ch8Game.inspectState.active = true;
    quorum319H.action(sound, ch8Game);
    if (!ch8Modal || ch8Modal.id !== 'quorum_319h_evacuation_minutes') {
      throw new Error(`Expected quorum_319h_evacuation_minutes on second press, got ${ch8Modal?.id}`);
    }
    // Partial (2/4) vs Full (4/4) personal relay check on Suite 319 Six-Pen Chronograph
    ch8Modal = null;
    ch8Game.inspectState.active = false;
    const cPart = chrono319.action(sound, ch8Game);
    if (
      !cPart.includes('2/4 RELAY PENS MOVING') ||
      !cPart.includes('Resting flat on zero stop: 5:A4 (PH A27B), 7:D5 (BH 254)') ||
      !ch8Disc.has('chronograph_319_observed') ||
      ch8Disc.has('chronograph_319_p13_locked') ||
      ch8Modal !== null
    ) {
      throw new Error(`Suite 319 Chronograph failed 2/4 partial relay observation: ${cPart}`);
    }
    ch8Game.activeRelays = new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']);
    const cLockObs = chrono319.action(sound, ch8Game);
    if (
      !cLockObs.includes('ALL 6 PENS IN PHASE LOCK') ||
      !cLockObs.includes('p6 = 13') ||
      !ch8Disc.has('chronograph_319_p13_locked') ||
      ch8Modal !== null
    ) {
      throw new Error(`Suite 319 Chronograph failed 4/4 observation-first lock: ${cLockObs}`);
    }
    ch8Game.inspectState.active = true;
    chrono319.minigame.getControls(ch8Game).buttons.find((b) => b.key === '3').onClick(sound, ch8Game);
    if (!ch8Modal || ch8Modal.id !== 'chronograph_319_l4_reply_ledger') {
      throw new Error(`Expected chronograph_319_l4_reply_ledger on [3] Read Calibration Ledger, got ${ch8Modal?.id}`);
    }

    // 4) Verify Mode B Minigame #12 (?v=158): Floor 2 Room 233A Porter Garnett Laboratory Hand Press (C05 & C09)!
    const f2PropsAlb = props.builtFloors.get('2');
    const albItem = f2PropsAlb.interactables.find(
      (it) => it.minigame && it.minigame.id === 'albion_233a' && it.label === 'Pull Broadside on Laboratory Hand Press (1923)'
    );
    if (!albItem) {
      throw new Error('Missing albion_233a Close-Up Inspection minigame in Floor 2 Room 233A!');
    }
    const albDisc = new Set();
    let albModal = null;
    const albGame = {
      collab,
      travelerName: 'Verifier',
      inspectState: { active: false },
      recordDiscovery: (id) => {
        const fresh = !albDisc.has(id);
        albDisc.add(id);
        return fresh;
      },
      hasDiscovery: (id) => albDisc.has(id),
      openLetterModal: (lt) => { albModal = lt; },
    };
    const albIntro = albItem.action(sound, albGame);
    if (!albIntro.includes('PORTER GARNETT’S LABORATORY PRESS') || albIntro.includes('INTERLOCK')) {
      throw new Error(`Unexpected initial E intro on Room 233A Albion Hand Press: ${albIntro}`);
    }
    albGame.inspectState.active = true;
    const albUngauged = albItem.minigame.getControls(albGame).buttons[3].onClick(sound, albGame);
    if (!albUngauged.includes('ALBION PLATEN STOP INTERLOCK')) {
      throw new Error(`Expected ungauged platen interlock on Albion press, got: ${albUngauged}`);
    }
    // Gauge Forme I (23.22 + 0.38 = 23.60 mm, 38% RH) — verify zero spoiler verdicts & test 0.72 mm dry-rag trap!
    const gForme1 = albItem.minigame.getControls(albGame).buttons[1].onClick(sound, albGame);
    if (!gForme1.includes('23.22 mm') || !gForme1.includes('38% RH') || /VALID|INVALID|CORRECT|SOLVED|DRY|WET/i.test(gForme1)) {
      throw new Error(`Albion micrometer leaked spoiler or wrong measurement: ${gForme1}`);
    }
    while (!albItem.minigame.getControls(albGame).buttons[2].label.includes('0.72 mm')) {
      albItem.minigame.getControls(albGame).buttons[2].onClick(sound, albGame);
    }
    const dryTrap = albItem.minigame.getControls(albGame).buttons[3].onClick(sound, albGame);
    if (!dryTrap.includes('DRY-FIBER INK REJECTION') || albDisc.has('albion_233a_garnett_colophon')) {
      throw new Error(`Expected dry-rag Rule 2 trap on Forme I + 0.72 mm, got: ${dryTrap}`);
    }
    // Step to Forme II (18-pt Goudy: 23.32 + 0.44 = 23.76 mm, 56% RH), gauge, test over-packed 0.72 mm, then lock 0.56 mm!
    albItem.minigame.getControls(albGame).buttons[0].onClick(sound, albGame);
    albItem.minigame.getControls(albGame).buttons[1].onClick(sound, albGame);
    const bruisedRes = albItem.minigame.getControls(albGame).buttons[3].onClick(sound, albGame);
    if (!bruisedRes.includes('PUNCH-THROUGH OVER-IMPRESSION')) {
      throw new Error(`Expected punch-through over-impression at 0.72 mm on Forme II, got: ${bruisedRes}`);
    }
    while (!albItem.minigame.getControls(albGame).buttons[2].label.includes('0.56 mm')) {
      albItem.minigame.getControls(albGame).buttons[2].onClick(sound, albGame);
    }
    const preAlbCtrls = albItem.minigame.getControls(albGame);
    if (preAlbCtrls.meter.value >= 0.90 || preAlbCtrls.meter.good) {
      throw new Error(`Albion Hand Press leaked solution via pre-execution meter (${preAlbCtrls.meter.value})!`);
    }
    const albSolveRes = preAlbCtrls.buttons[3].onClick(sound, albGame);
    const fxVerm = collab.getWorldEffect('albion_233a_vermilion');
    if (!albSolveRes.includes('SPECIMEN NO. 219 PULLED CLEANLY') || !fxVerm?.active || !albDisc.has('albion_233a_garnett_colophon')) {
      throw new Error(`Albion Hand Press failed to trigger albion_233a_vermilion or record discovery: ${albSolveRes}`);
    }
    collab.effects?.clear?.();
    const postAlbBtns = albItem.minigame.getControls(albGame).buttons;
    const colBtn = postAlbBtns.find((b) => b.label.includes('1923 Colophon'));
    if (!colBtn) {
      throw new Error('Personal 1923 Colophon button [5] vanished when shared collab timer expired!');
    }
    colBtn.onClick(sound, albGame);
    if (!albModal || albModal.id !== 'albion_233a_porter_garnett_colophon') {
      throw new Error(`Expected albion_233a_porter_garnett_colophon modal, got ${albModal?.id}`);
    }

    // 4c) Mode A Narrative Chapter 9 (?v=159): Room C2 Sympathetic Bell-Jar Prototype & Room 446G Tug #3 Guard-Band Ephemeris Plotter!
    const c2Item = props.builtFloors.get('C')?.interactables?.find((it) => it.isC2SympatheticBench);
    const p446Item = props.builtFloors.get('4')?.interactables?.find((it) => it.is446GEphemerisPlotter);
    if (!c2Item || !p446Item) {
      throw new Error(`Missing Narrative Ch. 9 interactables: C2=${Boolean(c2Item)}, 446G=${Boolean(p446Item)}`);
    }
    if (!checkWalkableSegment('C', -87.80, -18.28, -86.60, -17.10, 0.20).ok) {
      throw new Error('Room C2 doorway approach obstructed by C2 Sympathetic Bell-Jar Bench!');
    }
    if (!checkWalkableSegment('4', 94.32, 0.45, 94.80, 4.60, 0.20).ok) {
      throw new Error('Room 446G doorway/east-bench approach obstructed by 446G Ephemeris Plotter!');
    }
    const c9Disc = new Set();
    const c9Relays = new Set(['relay_phil', 'relay_stat']);
    let c9Modal = null;
    const c9Game = {
      collab,
      activeRelays: c9Relays,
      inspectState: { active: false },
      discoveries: c9Disc,
      recordDiscovery(id) {
        if (c9Disc.has(id)) return false;
        c9Disc.add(id);
        return true;
      },
      openLetterModal(doc) {
        c9Modal = doc;
      },
    };
    props.setpieces.activeRelayIds = c9Relays;
    for (const fn of props.builtFloors.get('C').animators) fn(1.25, 0.016);
    for (const fn of props.builtFloors.get('4').animators) fn(1.25, 0.016);
    // Stage 1 (<4/4 relays): C2 logs blueprint only (bell-jar motionless) & 446G shows quarantine warning without opening ack slip
    const c2ObsPre = c2Item.action(sound, c9Game);
    if (!c2ObsPre.includes('BELL-JAR TINES MOTIONLESS') || !c9Disc.has('c2_cupola_blueprint_observed') || c9Disc.has('c2_sympathetic_jar_verified') || c9Modal) {
      throw new Error(`C2 pre-lock observation failed two-stage or C09 check: ${c2ObsPre}`);
    }
    c9Game.inspectState.active = true;
    c2Item.action(sound, c9Game);
    if (!c9Modal || c9Modal.id !== 'c2_hamerschlag_passive_cupola_dossier') {
      throw new Error(`Expected c2_hamerschlag_passive_cupola_dossier on [Space], got ${c9Modal?.id}`);
    }
    c9Modal = null;
    c9Game.inspectState.active = false;
    const p446Pre = p446Item.action(sound, c9Game);
    if (!p446Pre.includes('QUARANTINE BEACON ACTIVE') || !c9Disc.has('w3vc_446g_ephemeris_observed') || c9Disc.has('w3vc_446g_skiff_ack_logged') || c9Modal) {
      throw new Error(`446G pre-lock ephemeris leaked post-lock skiff acknowledgment: ${p446Pre}`);
    }
    // Shared collab world effects must NOT spoof C2 bell-jar or 446G skiff acknowledgment (strict C09)!
    collab.triggerWorldEffect('relay_convergence_fake', { preset: 'vermilion_broadside' }, 300);
    const p446StillPre = p446Item.action(sound, c9Game);
    if (!p446StillPre.includes('QUARANTINE BEACON ACTIVE') || c9Disc.has('w3vc_446g_skiff_ack_logged')) {
      throw new Error('Shared collab world effect spoofed personal 446G ephemeris lock (C09 violation)!');
    }
    collab.effects?.clear?.();
    // Stage 2 (4/4 personal relays active): C2 bell-jar tines vibrate in 11 ⇄ 13 counter-phase & 446G plots inbound Skiff #7 arc!
    c9Relays.add('relay_eng');
    c9Relays.add('relay_hist');
    props.setpieces.activeRelayIds = c9Relays;
    for (const fn of props.builtFloors.get('C').animators) fn(1.50, 0.016);
    for (const fn of props.builtFloors.get('4').animators) fn(1.50, 0.016);
    c9Game.inspectState.active = false;
    const c2ObsPost = c2Item.action(sound, c9Game);
    if (!c2ObsPost.includes('SYMPATHETIC BELL-JAR RINGING!') || !c9Disc.has('c2_sympathetic_jar_verified')) {
      throw new Error(`C2 post-lock sympathetic bell-jar verification failed: ${c2ObsPost}`);
    }
    const p446PostObs = p446Item.action(sound, c9Game);
    if (!p446PostObs.includes('INBOUND SKIFF ARC PLOTTED!') || !c9Disc.has('w3vc_446g_skiff_ack_logged') || c9Modal) {
      throw new Error(`446G post-lock observation failed observation-first stage: ${p446PostObs}`);
    }
    c9Game.inspectState.active = true;
    p446Item.action(sound, c9Game);
    if (!c9Modal || c9Modal.id !== 'w3vc_446g_tug3_all_clear_ack') {
      throw new Error(`Expected w3vc_446g_tug3_all_clear_ack on [Space], got ${c9Modal?.id}`);
    }

    // 4h) Mode B Minigame #13: Floor 1 Room PH 107H Zener & Chladni Nodal-Plate Calibration Bench (chladni_107h)
    const chladniItem = props.builtFloors.get('1').interactables.find((it) => it.minigame?.id === 'chladni_107h');
    if (!chladniItem) {
      throw new Error('Missing Floor 1 Room 107H Zener & Chladni Nodal-Plate Minigame (chladni_107h)!');
    }
    const chDisc = new Set();
    let chModal = null;
    const chGame = {
      collab,
      travelerName: 'ZenerVerifier',
      inspectState: { active: false },
      hasDiscovery: (id) => chDisc.has(id),
      recordDiscovery: (id) => { const n = !chDisc.has(id); chDisc.add(id); return n; },
      closeObjectInspect: () => {},
      openLetterModal: (doc) => { chModal = doc; },
    };
    const chIntro = chladniItem.action(sound, chGame);
    if (!chIntro.includes('CHLADNI & ZENER ANELASTICITY BENCH') || chIntro.includes('UNBOWED')) {
      throw new Error(`Unexpected chladni_107h intro text on [E]: ${chIntro}`);
    }
    chGame.inspectState.active = true;
    // Unbowed interlock on [4] / [Space] before drawing [2] Bow Test Stroke:
    const chUnbowed = chladniItem.action(sound, chGame);
    if (!chUnbowed.includes('UNBOWED NODAL STATION')) {
      throw new Error(`Expected UNBOWED NODAL STATION interlock before bowing [2], got: ${chUnbowed}`);
    }
    // Bow Pin A (0.25 L): raw m = 3, n = 2, Q⁻¹ = 2.85 × 10⁻⁴ with zero verdict spoilers:
    let chUi = chladniItem.minigame.getControls(chGame);
    const chBowA = chUi.buttons[1].onClick(sound, chGame);
    if (!chBowA.includes('m = 3, n = 2') || !chBowA.includes('2.85') || /VALID|INVALID|CORRECT|SOLVED|QUENCH/i.test(chBowA)) {
      throw new Error(`Pin A bow stroke missing raw data or leaked verdict spoiler: ${chBowA}`);
    }
    // Trap check: Pin A @ 260 Hz matches f = 20*(3²+2²) = 260 Hz, but fails Zener thermoelastic damping (Q⁻¹ = 2.85 > 0.40):
    const chTrapA = chUi.buttons[3].onClick(sound, chGame);
    if (!chTrapA.includes('ZENER THERMOELASTIC DAMPING')) {
      throw new Error(`Expected ZENER THERMOELASTIC DAMPING trap on Pin A @ 260 Hz, got: ${chTrapA}`);
    }
    // Step [1] twice -> Pin C (0.10 L), draw [2] Bow Test Stroke (m = 5, n = 2, Q⁻¹ = 0.22 × 10⁻⁴):
    chUi.buttons[0].onClick(sound, chGame); // Pin B
    chUi.buttons[0].onClick(sound, chGame); // Pin C
    chUi = chladniItem.minigame.getControls(chGame);
    const chBowC = chUi.buttons[1].onClick(sound, chGame);
    if (!chBowC.includes('m = 5, n = 2') || !chBowC.includes('0.22') || /VALID|INVALID|CORRECT|SOLVED|QUENCH/i.test(chBowC)) {
      throw new Error(`Pin C bow stroke missing raw data or leaked verdict spoiler: ${chBowC}`);
    }
    // Step [3] twice (260 -> 340 -> 500 Hz Pythagorean decoy) and verify beat chatter:
    chUi.buttons[2].onClick(sound, chGame); // 340 Hz
    chUi.buttons[2].onClick(sound, chGame); // 500 Hz
    const chDecoy500 = chUi.buttons[3].onClick(sound, chGame);
    if (!chDecoy500.includes('OFF-RESONANCE BEAT CHATTER')) {
      throw new Error(`Expected OFF-RESONANCE BEAT CHATTER at 500 Hz decoy on Pin C, got: ${chDecoy500}`);
    }
    // Step [3] once more -> 580 Hz = 20*(5²+2²); pre-execution meter must NOT spoiler-peak!
    chUi.buttons[2].onClick(sound, chGame); // 580 Hz
    chUi = chladniItem.minigame.getControls(chGame);
    if (chUi.meter.good || chUi.meter.value >= 0.90) {
      throw new Error(`Pre-execution meter spoiler detected on chladni_107h: ${JSON.stringify(chUi.meter)}`);
    }
    // Commit [4] Lock HP 200CD Transducer:
    const chSolved = chUi.buttons[3].onClick(sound, chGame);
    if (!chSolved.includes('ADIABATIC CYMATIC RESONANCE LOCKED') || !chDisc.has('chladni_107h_zener_note')) {
      throw new Error(`Failed to lock chladni_107h adiabatic resonance at Pin C @ 580 Hz: ${chSolved}`);
    }
    const chFx = collab.getWorldEffect('chladni_107h_cymatic');
    if (!chFx?.active || chFx.preset !== 'chladni_gold') {
      throw new Error(`chladni_107h_cymatic world effect not triggered with preset chladni_gold: ${JSON.stringify(chFx)}`);
    }
    for (const fn of props.builtFloors.get('1').animators) fn(2.20, 0.016);
    // Strict C09: clearing shared collab timers must NOT revoke personal Zener assay note [5]!
    collab.effects?.clear?.();
    chUi = chladniItem.minigame.getControls(chGame);
    const zenerBtn = chUi.buttons.find((b) => b.key === '5');
    if (!zenerBtn) {
      throw new Error('Expected [5] Read 1948 Zener Note button after personal chladni_107h completion!');
    }
    zenerBtn.onClick(sound, chGame);
    if (!chModal || chModal.id !== 'chladni_107h_clarence_zener_assay') {
      throw new Error(`Expected chladni_107h_clarence_zener_assay modal on [5], got: ${chModal?.id}`);
    }

    // 5) Akdeniz GPU Cluster & Tok/s Monitor live 4-cluster refresh + station-wide 0 canvas text overflows!
    globalThis.fetch = async (url) => {
      if (String(url).includes('akdeniz')) {
        return {
          ok: true,
          async json() {
            return {
              ok: true,
              jobsIso: '2026-12-11T12:47:29',
              tok: { total: 46250, avg_24h: 57800, max_24h: 246590, by: { deltaai: 20390, nrp: 3010, orchard: 22850, wright: 4430 } },
              clusters: [
                { name: 'NCSA', label: 'DeltaAI', jobs: { running: { gpu: 3 }, waiting: { gpu: 27 } }, gpus: { running: 6, waiting: 54 }, alloc: { balance: 3354 } },
                { name: 'ORCHARD', jobs: { running: { gpu: 8 }, waiting: { gpu: 30 } }, gpus: { running: 8, waiting: 60 }, hours: { gpu: 1472 } },
                { name: 'NRP', label: 'Nautilus', jobs: { running: { gpu: 20 }, waiting: { gpu: 0 } }, gpus: { running: 20, waiting: 0 }, hours: { gpu: 5075 } },
                { name: 'WRIGHT', label: 'pn04', jobs: { running: { gpu: 8 }, waiting: { gpu: 0 } }, gpus: { running: 4, waiting: 0 }, hours: { gpu: 83 } },
              ],
              gpu: { name: 'NVIDIA GeForce RTX 4090', util: 98, mem_used_mb: 22800, mem_total_mb: 24576, temp: 74, power: 412 },
            };
          },
        };
      }
      return { ok: false, status: 404, async json() { return {}; } };
    };
    const akItem = props.builtFloors.get('1').interactables.find((it) => it.label === 'Inspect Akdeniz GPU Cluster Monitor (Live)');
    if (!akItem) {
      throw new Error('Missing Inspect Akdeniz GPU Cluster Monitor (Live) interactable on Floor 1!');
    }
    akItem.action(sound);
    await new Promise((r) => setTimeout(r, 40));
    if (globalThis.__verifyAkdenizActiveDraws.length === 0) {
      throw new Error('Akdeniz GPU Cluster Monitor did not render ACTIVE cluster throughput breakdown on refresh!');
    }
    const akDraw = globalThis.__verifyAkdenizActiveDraws[globalThis.__verifyAkdenizActiveDraws.length - 1];
    if (!akDraw.mw || akDraw.mw > 710 || akDraw.right > akDraw.bR) {
      throw new Error(`Akdeniz ACTIVE line overflowed CRT border: ${JSON.stringify(akDraw)}`);
    }

    // 6) Narrative Ch. 10 (?v=161): Floor 2 BH 254 Sato Step-Stool & Floor 1 BH 176 East Portico Harbor Pedestal
    {
      const r254 = world.floors.find((f) => f.id === '2').rooms.find((r) => r.id === '254');
      const r176 = world.floors.find((f) => f.id === '1').rooms.find((r) => r.id === '176');
      const satoItem = props.builtFloors.get('2').interactables.find((it) => it.is254SatoStepStool);
      const relay254 = props.builtFloors.get('2').interactables.find((it) => String(it.label).includes('Upper Archive Relay (D5)'));
      const harborItem = props.builtFloors.get('1').interactables.find((it) => it.is176HarborPedestal);
      const millerItem = props.builtFloors.get('2').interactables.find((it) => it.label === 'Talk to John Miller');
      if (!satoItem || !relay254) {
        throw new Error('Missing BH 254 Apprentice Sato Step-Stool or Upper Archive Relay (D5) on Floor 2!');
      }
      if (!harborItem) {
        throw new Error('Missing BH 176 East Portico Harbor-Lantern & Skiff Berth Pedestal on Floor 1!');
      }
      if (!building.pointInPoly(satoItem.x, satoItem.z, r254.polygon)) {
        throw new Error(`BH 254 Sato Step-Stool (${satoItem.x}, ${satoItem.z}) outside Room 254 polygon!`);
      }
      if (!building.pointInPoly(harborItem.x, harborItem.z, r176.polygon)) {
        throw new Error(`BH 176 East Portico Harbor Pedestal (${harborItem.x}, ${harborItem.z}) outside Room 176 polygon!`);
      }
      const walk254 = checkWalkableSegment('2', relay254.x, relay254.z, satoItem.x, satoItem.z, 0.20);
      if (!walk254.ok) {
        throw new Error(`Unwalkable path between Relay D5 and Sato Step-Stool in BH 254: ${JSON.stringify(walk254)}`);
      }
      const walk176 = checkWalkableSegment('1', 149.55, -3.45, harborItem.x, harborItem.z, 0.20);
      if (!walk176.ok) {
        throw new Error(`Unwalkable path between Foyer Logbook Lectern and East Portico Harbor Pedestal in BH 176: ${JSON.stringify(walk176)}`);
      }

      const ch10Disc = new Set();
      let ch10Modal = null;
      const ch10Game = {
        collab,
        activeRelays: new Set(['relay_phil', 'relay_stat', 'relay_eng']), // 3/4 relays (< 4/4!)
        inspectState: { active: false },
        recordDiscovery: (id) => { const f = !ch10Disc.has(id); ch10Disc.add(id); return f; },
        hasDiscovery: (id) => ch10Disc.has(id),
        openLetterModal: (doc) => { ch10Modal = doc; },
      };

      // Part A: Two-stage C10 observation-first on BH 254 Sato Step-Stool
      const satoObs = satoItem.action(sound, ch10Game);
      if (!ch10Disc.has('bh254_sato_clamp_stool') || ch10Modal !== null || !String(satoObs).includes('OBSERVED ON OAK STEP-STOOL')) {
        throw new Error(`Expected C10 observation-first zoom on BH 254 Sato Step-Stool [E], got modal=${ch10Modal?.id} msg=${satoObs}`);
      }
      ch10Game.inspectState.active = true;
      satoItem.action(sound, ch10Game);
      if (!ch10Modal || ch10Modal.id !== 'bh254_sato_east_stair_slip') {
        throw new Error(`Expected bh254_sato_east_stair_slip modal on [Space], got: ${ch10Modal?.id}`);
      }

      // Part B: Strict C09 personal relay gating on BH 176 East Portico Harbor Pedestal
      ch10Modal = null;
      ch10Game.inspectState.active = false;
      collab.triggerWorldEffect('chladni_107h_cymatic', { preset: 'chladni_gold', durSec: 420 });
      const amberMsg = harborItem.action(sound, ch10Game);
      if (!ch10Disc.has('foyer_176_berth_observed') || ch10Disc.has('foyer_176_skiff_beacon_lit') || ch10Modal !== null || !String(amberMsg).includes('3/4 ACTIVE')) {
        throw new Error(`Strict C09 violation on BH 176 Harbor Pedestal at 3/4 relays: disc=${[...ch10Disc]} modal=${ch10Modal?.id} msg=${amberMsg}`);
      }

      // Restore 4th personal relay (relay_hist in BH 254) -> Green Harbor Lock!
      ch10Game.activeRelays.add('relay_hist');
      props.setpieces.activeRelayIds.add('relay_phil');
      props.setpieces.activeRelayIds.add('relay_stat');
      props.setpieces.activeRelayIds.add('relay_eng');
      props.setpieces.activeRelayIds.add('relay_hist');
      for (const fn of props.builtFloors.get('1').animators) fn(3.10, 0.016);
      collab.effects?.clear?.(); // clearing shared multiplayer effects must NOT revert personal 4/4 harbor lock!

      const greenObs = harborItem.action(sound, ch10Game);
      if (!ch10Disc.has('foyer_176_skiff_beacon_lit') || ch10Modal !== null || !String(greenObs).includes('GREEN HARBOR LOCK')) {
        throw new Error(`Expected C10 observation-first GREEN HARBOR LOCK on BH 176 Harbor Pedestal [E], got modal=${ch10Modal?.id} msg=${greenObs}`);
      }
      ch10Game.inspectState.active = true;
      harborItem.action(sound, ch10Game);
      if (!ch10Modal || ch10Modal.id !== 'foyer_176_east_forecourt_berth_card') {
        throw new Error(`Expected foyer_176_east_forecourt_berth_card modal on [Space], got: ${ch10Modal?.id}`);
      }

      // Verify John Miller in Room 208D reacts to both Ch. 10 discoveries once 4/4 relays hum
      let sawSato = false;
      let sawHarbor = false;
      for (let i = 0; i < 16; i++) {
        const line = millerItem.action(sound, ch10Game);
        if (String(line).includes('Sato’s oak library step-stool')) sawSato = true;
        if (String(line).includes('Fresnel harbor lantern inside the East Portico')) sawHarbor = true;
      }
      if (!sawSato || !sawHarbor) {
        throw new Error(`John Miller (208D) missing Ch. 10 discovery dialogue reactions: sawSato=${sawSato} sawHarbor=${sawHarbor}`);
      }
      props.setpieces.activeRelayIds.clear();
      for (const fn of props.builtFloors.get('1').animators) fn(3.40, 0.016);
    }

    // -------------------------------------------------------------------------
    // MODE B MINIGAME #14 (?v=162): Level A · Room BH A55A C.mmp 16x16 Crossbar
    // & DEC PDP-11/45 HYDRA Dmap Octal Relocation Puzzle
    // -------------------------------------------------------------------------
    {
      const faProps = props.builtFloors.get('A');
      const pdpItem = faProps?.interactables?.find((it) => it.minigame?.id === 'pdp11_a55a');
      if (!pdpItem) {
        throw new Error('Missing Level A Room A55A C.mmp PDP-11/45 minigame (pdp11_a55a)!');
      }
      // Walkability from A55A north doorway (122.72, 30.07) to operator position in front of rack (119.10, 33.40)
      const walkA55A = checkWalkableSegment('A', 122.72, 30.80, 119.10, 33.40, 0.22);
      if (!walkA55A.ok) {
        throw new Error(`Unwalkable approach to Room A55A C.mmp PDP-11/45 console: ${JSON.stringify(walkA55A)}`);
      }

      const pdpDisc = new Set();
      let pdpModal = null;
      const pdpGame = {
        collab,
        travelerName: 'Verifier',
        inspectState: { active: true },
        recordDiscovery: (id) => { const f = !pdpDisc.has(id); pdpDisc.add(id); return f; },
        hasDiscovery: (id) => pdpDisc.has(id),
        openLetterModal: (doc) => { pdpModal = doc; },
        closeObjectInspect: () => {},
      };
      collab.effects?.clear?.();

      // 1) Physical Interlock: Throwing [4] before probing [2] must refuse
      let ctl = pdpItem.minigame.getControls(pdpGame);
      const unprobedMsg = ctl.buttons[3].onClick(sound, pdpGame);
      if (!String(unprobedMsg).includes('UNPROBED CROSSBAR PORT') || pdpDisc.has('pdp11_a55a_hydra_note')) {
        throw new Error(`Expected UNPROBED CROSSBAR PORT interlock on pdp11_a55a, got: ${unprobedMsg}`);
      }

      // 2) C05 Zero-Spoiler Check: Probing Port A (MP-03: 490 ns, PFN 240) and cycling all 4 SR choices must NOT alter meter.value
      const probeAMsg = ctl.buttons[1].onClick(sound, pdpGame);
      if (!String(probeAMsg).includes('490 ns') || !String(probeAMsg).includes('240')) {
        throw new Error(`Expected raw 490 ns & PFN 240 on MP-03 probe, got: ${probeAMsg}`);
      }
      const mAfterProbeA = pdpItem.minigame.getControls(pdpGame).meter.value;
      for (let k = 0; k < 4; k++) {
        pdpItem.minigame.getControls(pdpGame).buttons[2].onClick(sound, pdpGame);
        const mv = pdpItem.minigame.getControls(pdpGame).meter.value;
        if (mv !== mAfterProbeA) {
          throw new Error(`C05 meter spoiler leak on pdp11_a55a across SR presets: ${mv} !== ${mAfterProbeA}`);
        }
      }

      // 3) Rule 1 Contention Trap on MP-03 with valid checksum SR = 032401
      const trapAMsg = pdpItem.minigame.getControls(pdpGame).buttons[3].onClick(sound, pdpGame);
      if (!String(trapAMsg).includes('SEMAPHORE TIMEOUT') || pdpDisc.has('pdp11_a55a_hydra_note')) {
        throw new Error(`Expected Rule 1 SEMAPHORE TIMEOUT on MP-03 (490 ns > 220 ns), got: ${trapAMsg}`);
      }

      // 4) Advance to Port C (MP-13: 165 ns, PFN 520), probe [2], test decoy SR = 135200 (check-digit parity trap!)
      pdpItem.minigame.getControls(pdpGame).buttons[0].onClick(sound, pdpGame); // -> MP-06
      pdpItem.minigame.getControls(pdpGame).buttons[0].onClick(sound, pdpGame); // -> MP-13
      pdpItem.minigame.getControls(pdpGame).buttons[1].onClick(sound, pdpGame); // probe MP-13
      pdpItem.minigame.getControls(pdpGame).buttons[2].onClick(sound, pdpGame); // -> 065104
      pdpItem.minigame.getControls(pdpGame).buttons[2].onClick(sound, pdpGame); // -> 135200 (decoy!)
      const parityTrapMsg = pdpItem.minigame.getControls(pdpGame).buttons[3].onClick(sound, pdpGame);
      if (!String(parityTrapMsg).includes('CHECK-DIGIT PARITY TRAP') || pdpDisc.has('pdp11_a55a_hydra_note')) {
        throw new Error(`Expected Rule 2 CHECK-DIGIT PARITY TRAP on decoy SR=135200, got: ${parityTrapMsg}`);
      }

      // 5) Strict C09 Isolation: Simulated multiplayer world-effect from another player must NOT unlock personal [5] button!
      collab.triggerWorldEffect('pdp11_a55a_crossbar', { preset: 'hydra_crimson', durSec: 420 });
      if (pdpItem.minigame.getControls(pdpGame).buttons.some((b) => b.key === '5')) {
        throw new Error('C09 violation: shared pdp11_a55a_crossbar leaked [5] Wulf & Bell Memo before personal solve!');
      }
      collab.effects?.clear?.();

      // 6) Advance SR to 135203 (1+3+5+2+0 = 11 ≡ 3 mod 8) & latch [4] -> Solve!
      pdpItem.minigame.getControls(pdpGame).buttons[2].onClick(sound, pdpGame); // -> 135203
      const winMsg = pdpItem.minigame.getControls(pdpGame).buttons[3].onClick(sound, pdpGame);
      if (!String(winMsg).includes('HYDRA CAPABILITY QUORUM LOCKED') || !pdpDisc.has('pdp11_a55a_hydra_note') || !collab.getWorldEffect('pdp11_a55a_crossbar')?.active) {
        throw new Error(`Expected HYDRA CAPABILITY QUORUM LOCKED on MP-13 + SR 135203, got: ${winMsg}`);
      }
      for (const fn of faProps.animators) fn(4.25, 0.016, 1.0);

      // Clearing shared world effect must NOT revoke personal [5] Wulf & Bell Memo button (C09!)
      collab.effects?.clear?.();
      ctl = pdpItem.minigame.getControls(pdpGame);
      const btn5 = ctl.buttons.find((b) => b.key === '5');
      if (!btn5) {
        throw new Error('C09 violation: clearing shared pdp11_a55a_crossbar hid personal [5] Wulf & Bell Memo button!');
      }
      btn5.onClick(sound, pdpGame);
      if (!pdpModal || pdpModal.id !== 'pdp11_a55a_wulf_bell_cmmp_memo') {
        throw new Error(`Expected pdp11_a55a_wulf_bell_cmmp_memo modal on [5], got: ${pdpModal?.id}`);
      }
    }

    // --- Mode A Narrative Ch. 11 (?v=163): BH 145C Causal-Screening Desk & PH 132 DeGroot–Kadane Bayesian Desk ---
    {
      const f1Obj = world.floors.find((f) => f.id === '1');
      const r145C = f1Obj?.rooms.find((r) => r.id === '145C');
      const r132 = f1Obj?.rooms.find((r) => r.id === '132');
      const f1Props = props.builtFloors.get('1');
      const philDesk = f1Props?.interactables.find((it) => it.is145CCausalDesk);
      const statDesk = f1Props?.interactables.find((it) => it.is132BayesDesk);
      const philRelay = f1Props?.interactables.find((it) => String(it.label || '').includes('Philosophy Relay (D4)'));
      const statRelay = f1Props?.interactables.find((it) => String(it.label || '').includes('Statistics Relay (F#4)'));
      if (!philDesk || !statDesk || !philRelay || !statRelay || !r145C || !r132) {
        throw new Error('Missing Narrative Ch. 11 BH 145C Causal Desk or PH 132 Bayesian Desk on Floor 1!');
      }
      if (!building.pointInPoly(philDesk.x, philDesk.z, r145C.polygon)) {
        throw new Error(`BH 145C Causal Desk (${philDesk.x}, ${philDesk.z}) fell outside Room 145C polygon!`);
      }
      if (!building.pointInPoly(statDesk.x, statDesk.z, r132.polygon)) {
        throw new Error(`PH 132 Bayesian Desk (${statDesk.x}, ${statDesk.z}) fell outside Room 132 polygon!`);
      }
      const walk145 = checkWalkableSegment('1', philRelay.x, philRelay.z, philDesk.x, philDesk.z + 0.55);
      if (!walk145.ok) {
        throw new Error(`Blocked path between Philosophy Relay D4 and BH 145C Causal Desk: ${JSON.stringify(walk145)}`);
      }
      const walk132 = checkWalkableSegment('1', statRelay.x, statRelay.z, statDesk.x, statDesk.z - 0.55);
      if (!walk132.ok) {
        throw new Error(`Blocked path between Statistics Relay F#4 and PH 132 Bayesian Desk: ${JSON.stringify(walk132)}`);
      }

      // Test observation-first [E] -> [Space] and strict C09 personal relay gating (unaffected by shared collab effects)
      const ch11Disc = new Set();
      const ch11Relays = new Set();
      let ch11Modal = null;
      const ch11Game = {
        collab,
        activeRelays: ch11Relays,
        inspectState: { active: false },
        recordDiscovery: (id) => {
          const fresh = !ch11Disc.has(id);
          ch11Disc.add(id);
          return fresh;
        },
        hasDiscovery: (id) => ch11Disc.has(id),
        openLetterModal: (doc) => { ch11Modal = doc; },
      };

      collab.triggerWorldEffect('orb_219_resonance', { preset: 'harmonic_gold', durSec: 360 });
      const obs145Pre = philDesk.action(sound, ch11Game);
      if (!String(obs145Pre).includes('04:00 SHOCK TRIPPED') || ch11Modal !== null || ch11Disc.has('bh145c_d4_sustain_latched')) {
        throw new Error(`Expected observation-first un-latched D4 state in BH 145C before personal relay_phil, got: ${obs145Pre}`);
      }
      ch11Game.inspectState.active = true;
      philDesk.action(sound, ch11Game);
      if (!ch11Modal || ch11Modal.id !== 'bh145c_lindqvist_screening_note') {
        throw new Error(`Expected bh145c_lindqvist_screening_note on [Space] in BH 145C, got: ${ch11Modal?.id}`);
      }

      ch11Modal = null;
      ch11Game.inspectState.active = false;
      // Because ch11Game just logged E2 (bh145c_causal_cutout_observed: +1.47), log10 O = -1.20 + 1.47 = +0.27 -> P = 0.651!
      const obs132Pre = statDesk.action(sound, ch11Game);
      if (!String(obs132Pre).includes('0/4 RELAYS') || !String(obs132Pre).includes('0.651') || ch11Modal !== null || ch11Disc.has('ph132_posterior_converged')) {
        throw new Error(`Expected observation-first 0/4 + E2 Bayesian state (P=0.651) in PH 132 despite shared collab effect, got: ${obs132Pre}`);
      }

      // Activate personal relay_phil & all 4 relays -> verify immediate C09 latch & posterior convergence
      ch11Relays.add('relay_phil');
      props.setpieces.activeRelayIds = ch11Relays;
      for (const fn of f1Props.animators) fn(2.5, 0.016, 1.0);
      const obs145Post = philDesk.action(sound, ch11Game);
      if (!String(obs145Post).includes('D4 SUSTAIN LATCHED') || !ch11Disc.has('bh145c_d4_sustain_latched')) {
        throw new Error(`Expected D4 SUSTAIN LATCHED in BH 145C once personal relay_phil is active, got: ${obs145Post}`);
      }

      for (const id of ['relay_stat', 'relay_eng', 'relay_hist']) ch11Relays.add(id);
      collab.effects?.clear?.();
      for (const fn of f1Props.animators) fn(3.5, 0.016, 1.0);
      // 4/4 relays alone (without Suite 319 causal intervention chronograph_319_hypothesis_tested) must NOT grant E3!
      const obs132RelayOnly = statDesk.action(sound, ch11Game);
      if (!String(obs132RelayOnly).includes('4/4 RELAYS') || !String(obs132RelayOnly).includes('0.651') || ch11Disc.has('ph132_posterior_converged')) {
        throw new Error(`Expected 4/4 relays without Suite 319 gate test to withhold E3 (P=0.651), got: ${obs132RelayOnly}`);
      }
      // Once E3 (chronograph_319_hypothesis_tested) is logged, E2 + E3 yields ~0.999 (< 0.99998 without E1)
      ch11Disc.add('chronograph_319_hypothesis_tested');
      const obs132PartialEv = statDesk.action(sound, ch11Game);
      if (!String(obs132PartialEv).includes('4/4 RELAYS') || !String(obs132PartialEv).includes('0.999')) {
        throw new Error(`Expected evidence-conditioned posterior (~0.999) before E1 clamp discovery, got: ${obs132PartialEv}`);
      }
      // Once E1 (a27b_polishing_docket) is also logged, posterior reaches full +4.70 / 0.99998!
      ch11Disc.add('a27b_polishing_docket');
      const obs132Post = statDesk.action(sound, ch11Game);
      if (!String(obs132Post).includes('4/4 RELAYS') || !String(obs132Post).includes('0.99998') || !ch11Disc.has('ph132_fsharp_sustain_latched') || !ch11Disc.has('ph132_posterior_converged')) {
        throw new Error(`Expected 4/4 + E1+E2+E3 Bayesian convergence P=0.99998 in PH 132 even with collab cleared, got: ${obs132Post}`);
      }
      ch11Game.inspectState.active = true;
      statDesk.action(sound, ch11Game);
      if (!ch11Modal || ch11Modal.id !== 'ph132_degroot_kadane_margin_slip') {
        throw new Error(`Expected ph132_degroot_kadane_margin_slip on [Space] in PH 132, got: ${ch11Modal?.id}`);
      }
      props.setpieces.activeRelayIds = new Set();
    }

    // --- Mode B Minigame #15 (?v=164): Floor 4 Room 436D Brashear & Michelson Folded-Arm Interferometer ---
    {
      const f4Obj = world.floors.find((f) => f.id === '4');
      const r436D = f4Obj?.rooms.find((r) => r.id === '436D');
      const f4Props = props.builtFloors.get('4');
      const ifmItem = f4Props?.interactables.find((it) => it.minigame?.id === 'interferometer_436d');
      if (!ifmItem || !r436D) {
        throw new Error('Missing Mode B Minigame #15 interferometer_436d in Attic Room 436D!');
      }
      if (!building.pointInPoly(ifmItem.x, ifmItem.z, r436D.polygon)) {
        throw new Error(`interferometer_436d (${ifmItem.x}, ${ifmItem.z}) fell outside Room 436D polygon!`);
      }
      const walk436 = checkWalkableSegment('4', 32.10, -8.35, ifmItem.x, ifmItem.z + 0.72);
      if (!walk436.ok) {
        throw new Error(`Blocked path from Room 436D west entrance to interferometer_436d: ${JSON.stringify(walk436)}`);
      }

      const ifmDisc = new Set();
      let ifmModal = null;
      const ifmGame = {
        collab,
        inspectState: { active: true },
        recordDiscovery: (id) => {
          const fresh = !ifmDisc.has(id);
          ifmDisc.add(id);
          return fresh;
        },
        hasDiscovery: (id) => ifmDisc.has(id),
        openLetterModal: (doc) => { ifmModal = doc; },
      };

      // 1) Sweep interlock before [2]
      let ctl = ifmItem.minigame.getControls(ifmGame);
      const unprobedMsg = ctl.buttons[3].onClick(sound, ifmGame);
      if (!String(unprobedMsg).includes('UNSWEPT INTERFEROMETER ARM') || ifmDisc.has('interferometer_436d_brashear_note')) {
        throw new Error(`Expected UNSWEPT INTERFEROMETER ARM before [2], got: ${unprobedMsg}`);
      }

      // 2) Sweep Lamp A (Na-D: V = 0.24) & verify C05 zero meter spoiler across all 4 micrometer settings
      ifmItem.minigame.getControls(ifmGame).buttons[1].onClick(sound, ifmGame);
      const mAfterSweepA = ifmItem.minigame.getControls(ifmGame).meter.value;
      for (let k = 0; k < 4; k++) {
        ifmItem.minigame.getControls(ifmGame).buttons[2].onClick(sound, ifmGame);
        const mv = ifmItem.minigame.getControls(ifmGame).meter.value;
        if (mv !== mAfterSweepA) {
          throw new Error(`C05 meter spoiler leak on interferometer_436d across Δd presets: ${mv} !== ${mAfterSweepA}`);
        }
      }

      // 3) Rule 1 Low Visibility Trap on Na-D (V = 0.24 < 0.80) even with +11.79 µm
      const visTrapMsg = ifmItem.minigame.getControls(ifmGame).buttons[3].onClick(sound, ifmGame);
      if (!String(visTrapMsg).includes('LOW FRINGE VISIBILITY') || ifmDisc.has('interferometer_436d_brashear_note')) {
        throw new Error(`Expected Rule 1 LOW FRINGE VISIBILITY on Na-D (V=0.24), got: ${visTrapMsg}`);
      }

      // 4) Step to Lamp C (Cd-Red 643.85 nm, V = 0.94, ΔN = 50), sweep [2], test +32.19 µm 2x full-wave overshoot decoy!
      ifmItem.minigame.getControls(ifmGame).buttons[0].onClick(sound, ifmGame); // -> Hg-198
      ifmItem.minigame.getControls(ifmGame).buttons[0].onClick(sound, ifmGame); // -> Cd-Red
      ifmItem.minigame.getControls(ifmGame).buttons[1].onClick(sound, ifmGame); // sweep Cd-Red
      ifmItem.minigame.getControls(ifmGame).buttons[2].onClick(sound, ifmGame); // -> +12.01
      ifmItem.minigame.getControls(ifmGame).buttons[2].onClick(sound, ifmGame); // -> +16.10
      ifmItem.minigame.getControls(ifmGame).buttons[2].onClick(sound, ifmGame); // -> +32.19 (2x decoy!)
      const decoy2xMsg = ifmItem.minigame.getControls(ifmGame).buttons[3].onClick(sound, ifmGame);
      if (!String(decoy2xMsg).includes('FOLDED-ARM 2× OVERSHOOT TRAP') || ifmDisc.has('interferometer_436d_brashear_note')) {
        throw new Error(`Expected Rule 2 FOLDED-ARM 2× OVERSHOOT TRAP on +32.19 µm, got: ${decoy2xMsg}`);
      }

      // 5) Strict C09 Isolation: Simulated multiplayer world effect must NOT leak [5] button before personal solve
      collab.triggerWorldEffect('interferometer_436d_cadmium', { preset: 'cadmium_fringe', durSec: 420 });
      if (ifmItem.minigame.getControls(ifmGame).buttons.some((b) => b.key === '5')) {
        throw new Error('C09 violation: shared interferometer_436d_cadmium leaked [5] Brashear Flat Note before personal solve!');
      }
      collab.effects?.clear?.();

      // 6) Dial back around to +16.10 µm ((50 * 0.64385) / 2) & lock [4] -> Solve!
      ifmItem.minigame.getControls(ifmGame).buttons[2].onClick(sound, ifmGame); // -> +11.79
      ifmItem.minigame.getControls(ifmGame).buttons[2].onClick(sound, ifmGame); // -> +12.01
      ifmItem.minigame.getControls(ifmGame).buttons[2].onClick(sound, ifmGame); // -> +16.10
      const winIfmMsg = ifmItem.minigame.getControls(ifmGame).buttons[3].onClick(sound, ifmGame);
      if (!String(winIfmMsg).includes('ZERO-OPD ACHROMATIC CENTRAL FRINGE LOCKED') || !ifmDisc.has('interferometer_436d_brashear_note') || !collab.getWorldEffect('interferometer_436d_cadmium')?.active) {
        throw new Error(`Expected ZERO-OPD ACHROMATIC CENTRAL FRINGE LOCKED on Cd-Red +16.10 µm, got: ${winIfmMsg}`);
      }
      for (const fn of f4Props.animators) fn(5.0, 0.016, 1.0);

      // Clearing shared world effect must NOT hide personal [5] button (C09!)
      collab.effects?.clear?.();
      const btn5Ifm = ifmItem.minigame.getControls(ifmGame).buttons.find((b) => b.key === '5');
      if (!btn5Ifm) {
        throw new Error('C09 violation: clearing shared interferometer_436d_cadmium hid personal [5] Brashear Flat Note!');
      }
      btn5Ifm.onClick(sound, ifmGame);
      if (!ifmModal || ifmModal.id !== 'interferometer_436d_brashear_michelson_memo') {
        throw new Error(`Expected interferometer_436d_brashear_michelson_memo on [5], got: ${ifmModal?.id}`);
      }
    }

    // --- Mode A Narrative Ch. 12 (?v=165): Mezzanine B50 Severance Locker & Floor 3 Shaft 380 Pod Bay 4 Unlatch Console ---
    {
      const fb5Obj = world.floors.find((f) => f.id === 'B.5');
      const rB50 = fb5Obj?.rooms.find((r) => r.id === 'B50');
      const fb5Props = props.builtFloors.get('B.5');
      const lockerItem = fb5Props?.interactables.find((it) => it.isB50SeveranceLocker);
      const gyroItem = fb5Props?.interactables.find((it) => it.minigame?.id === 'gyrostat_b50');

      const f3Obj = world.floors.find((f) => f.id === '3');
      const r319H = f3Obj?.rooms.find((r) => r.id === '319H');
      const f3Props = props.builtFloors.get('3');
      const podUnlatchItem = f3Props?.interactables.find((it) => it.is380PodUnlatchDesk);

      if (!lockerItem || !gyroItem || !rB50 || !podUnlatchItem || !r319H) {
        throw new Error('Missing Narrative Ch. 12 B50 Severance Locker or Floor 3 Pod Bay 4 Unlatch Console!');
      }
      if (!building.pointInPoly(lockerItem.x, lockerItem.z, rB50.polygon)) {
        throw new Error(`B50 Severance Locker (${lockerItem.x}, ${lockerItem.z}) fell outside Room B50 polygon!`);
      }
      if (!building.pointInPoly(podUnlatchItem.x, podUnlatchItem.z, r319H.polygon)) {
        throw new Error(`Shaft 380 Pod Unlatch Console (${podUnlatchItem.x}, ${podUnlatchItem.z}) fell outside Room 319H polygon!`);
      }
      const walkB50 = checkWalkableSegment('B.5', gyroItem.x + 1.4, gyroItem.z, lockerItem.x, lockerItem.z + 0.55);
      if (!walkB50.ok) {
        throw new Error(`Blocked path between B50 Gyrostat and Severance Locker: ${JSON.stringify(walkB50)}`);
      }
      const walk319H = checkWalkableSegment('3', -103.64, -5.05, podUnlatchItem.x, podUnlatchItem.z + 0.45);
      if (!walk319H.ok) {
        throw new Error(`Blocked path between Shaft 380 door and Pod Bay 4 Unlatch Console: ${JSON.stringify(walk319H)}`);
      }

      const ch12Disc = new Set();
      const ch12Relays = new Set(['relay_phil', 'relay_stat']);
      let ch12Modal = null;
      const ch12Game = {
        collab,
        activeRelays: ch12Relays,
        inspectState: { active: false },
        recordDiscovery: (id) => {
          const fresh = !ch12Disc.has(id);
          ch12Disc.add(id);
          return fresh;
        },
        hasDiscovery: (id) => ch12Disc.has(id),
        openLetterModal: (doc) => { ch12Modal = doc; },
      };

      // Shared multiplayer effect must NOT spoof personal 4/4 zero-strain / zero-drift state (C09!)
      collab.triggerWorldEffect('orb_219_resonance', { preset: 'harmonic_gold', durSec: 360 });
      const b50Pre = lockerItem.action(sound, ch12Game);
      if (!String(b50Pre).includes('±0.14 mm/s') || !String(b50Pre).includes('NO SQUIBS!') || ch12Modal !== null || ch12Disc.has('b50_l4_zero_strain_verified')) {
        throw new Error(`Expected observation-first ±0.14 mm/s libration in B50 at 2/4 relays, got: ${b50Pre}`);
      }
      ch12Game.inspectState.active = true;
      lockerItem.action(sound, ch12Game);
      if (!ch12Modal || ch12Modal.id !== 'b50_scaife_severance_locker_log') {
        throw new Error(`Expected b50_scaife_severance_locker_log on [Space] in B50, got: ${ch12Modal?.id}`);
      }

      ch12Modal = null;
      ch12Game.inspectState.active = false;
      const podPre = podUnlatchItem.action(sound, ch12Game);
      if (!String(podPre).includes('2/4 RELAYS') || !String(podPre).includes('CRANE PINS PULLED') || ch12Modal !== null || ch12Disc.has('shaft380_zero_drift_corridor_verified')) {
        throw new Error(`Expected observation-first 2/4 state on Shaft 380 Pod Console, got: ${podPre}`);
      }

      // Restore all 4 personal relays with collab cleared -> both instruments lock onto 0.000 mm/s!
      ch12Relays.add('relay_eng');
      ch12Relays.add('relay_hist');
      props.setpieces.activeRelayIds = ch12Relays;
      collab.effects?.clear?.();
      for (const fn of fb5Props.animators) fn(3.0, 0.016, 1.0);
      for (const fn of f3Props.animators) fn(3.0, 0.016, 1.0);

      const b50Post = lockerItem.action(sound, ch12Game);
      if (!String(b50Post).includes('0.000 mm/s ZERO STRAIN') || !ch12Disc.has('b50_l4_zero_strain_verified')) {
        throw new Error(`Expected 0.000 mm/s ZERO STRAIN in B50 at 4/4 personal relays, got: ${b50Post}`);
      }
      const podPost = podUnlatchItem.action(sound, ch12Game);
      if (!String(podPost).includes('0.000 mm/s ZERO-DRIFT LOCK') || !ch12Disc.has('shaft380_zero_drift_corridor_verified')) {
        throw new Error(`Expected 0.000 mm/s ZERO-DRIFT LOCK on Shaft 380 Pod Console at 4/4 personal relays, got: ${podPost}`);
      }
      ch12Game.inspectState.active = true;
      podUnlatchItem.action(sound, ch12Game);
      if (!ch12Modal || ch12Modal.id !== 'shaft380_pod4_quorum_unlatch_tag') {
        throw new Error(`Expected shaft380_pod4_quorum_unlatch_tag on [Space], got: ${ch12Modal?.id}`);
      }
      props.setpieces.activeRelayIds = new Set();
    }

    // --- Mode B Minigame #16 (?v=166): Mezzanine B.5 Room B52 Nichols & Hull Radiation-Pressure & B6 Foreline Rig ---
    {
      const fb5Obj = world.floors.find((f) => f.id === 'B.5');
      const rB52 = fb5Obj?.rooms.find((r) => r.id === 'B52');
      const fb5Props = props.builtFloors.get('B.5');
      const vacItem = fb5Props?.interactables.find((it) => it.minigame?.id === 'vacjar_b52');
      if (!rB52 || !vacItem) {
        throw new Error('Missing Mode B Minigame #16 vacjar_b52 in Mezzanine B.5 Room B52!');
      }
      if (!building.pointInPoly(vacItem.x, vacItem.z, rB52.polygon)) {
        throw new Error(`vacjar_b52 (${vacItem.x}, ${vacItem.z}) fell outside Room B52 polygon!`);
      }
      const walkB52 = checkWalkableSegment('B.5', -105.62, -38.45, vacItem.x, vacItem.z + 0.65);
      if (!walkB52.ok) {
        throw new Error(`Blocked walkable path from B52 north doorway to vacjar_b52: ${JSON.stringify(walkB52)}`);
      }

      const vDisc = new Set();
      let vModal = null;
      const vGame = {
        collab,
        inspectState: { active: true },
        recordDiscovery: (id) => {
          const fresh = !vDisc.has(id);
          vDisc.add(id);
          return fresh;
        },
        hasDiscovery: (id) => vDisc.has(id),
        openLetterModal: (doc) => { vModal = doc; },
      };

      // 1) Physical interlock before gauging [2]
      let ctl = vacItem.minigame.getControls(vGame);
      const ungaugedMsg = ctl.buttons[3].onClick(sound, vGame);
      if (!String(ungaugedMsg).includes('UNGAUGED VACUUM STAGE')) {
        throw new Error(`Expected UNGAUGED VACUUM STAGE interlock on vacjar_b52, got: ${ungaugedMsg}`);
      }

      // 2) Gauge Stage A [2] -> verify zero C05 meter spoiler leaks across [3] Torsion choices
      ctl.buttons[1].onClick(sound, vGame);
      const mAfterA = vacItem.minigame.getControls(vGame).meter.value;
      for (let k = 0; k < 4; k++) {
        vacItem.minigame.getControls(vGame).buttons[2].onClick(sound, vGame);
        const mv = vacItem.minigame.getControls(vGame).meter.value;
        if (mv !== mAfterA) {
          throw new Error(`C05 meter spoiler leak on vacjar_b52 across Torsion P_rad presets: ${mv} !== ${mAfterA}`);
        }
      }

      // 3) Rule 1 Paschen breakdown & thermal-creep trap on Stage A (50 mTorr > 1e-3 Torr)
      const paschenTrap = vacItem.minigame.getControls(vGame).buttons[3].onClick(sound, vGame);
      if (!String(paschenTrap).includes('PASCHEN BREAKDOWN & THERMAL-CREEP TRAP') || vDisc.has('vacjar_b52_nichols_note')) {
        throw new Error(`Expected PASCHEN BREAKDOWN & THERMAL-CREEP TRAP on Stage A, got: ${paschenTrap}`);
      }

      // 4) Advance to Stage C (1.0e-4 Torr), gauge [2], test 1x blackbody decoy 2.50 uPa (= I/c)
      vacItem.minigame.getControls(vGame).buttons[0].onClick(sound, vGame); // -> Stage B
      vacItem.minigame.getControls(vGame).buttons[0].onClick(sound, vGame); // -> Stage C
      vacItem.minigame.getControls(vGame).buttons[1].onClick(sound, vGame); // gauge Stage C
      const recoilTrap = vacItem.minigame.getControls(vGame).buttons[3].onClick(sound, vGame); // 2.50 uPa decoy
      if (!String(recoilTrap).includes('MIRROR RECOIL 2× FACTOR TRAP') || vDisc.has('vacjar_b52_nichols_note')) {
        throw new Error(`Expected MIRROR RECOIL 2x FACTOR TRAP on 2.50 uPa decoy, got: ${recoilTrap}`);
      }

      // 5) Strict C09 Isolation: simulated shared world effect from another player must NOT expose [5] Nichols note!
      collab.triggerWorldEffect('vacjar_b52_nichols', { preset: 'nichols_silver', durSec: 420 });
      if (vacItem.minigame.getControls(vGame).buttons.some((b) => b.key === '5')) {
        throw new Error('C09 violation: shared vacjar_b52_nichols leaked [5] Nichols & Stern Note before personal solve!');
      }
      collab.effects?.clear?.();

      // 6) Advance Torsion to 5.00 uPa (= 2I/c = 1500 / 3e8) and lock [4] -> Solve!
      vacItem.minigame.getControls(vGame).buttons[2].onClick(sound, vGame); // -> 5.00 uPa
      const winMsg = vacItem.minigame.getControls(vGame).buttons[3].onClick(sound, vGame);
      if (!String(winMsg).includes('B6 FORELINE CROSSOVER & NICHOLS–HULL PHOTON RECOIL CERTIFIED') || !vDisc.has('vacjar_b52_nichols_note') || !collab.getWorldEffect('vacjar_b52_nichols')?.active) {
        throw new Error(`Expected B6 FORELINE CROSSOVER & NICHOLS-HULL PHOTON RECOIL CERTIFIED, got: ${winMsg}`);
      }
      for (const fn of fb5Props.animators) fn(3.75, 0.016, 1.0);

      // Clearing shared world effect must NOT hide personal [5] Nichols & Stern Note button (C09!)
      collab.effects?.clear?.();
      ctl = vacItem.minigame.getControls(vGame);
      const btn5 = ctl.buttons.find((b) => b.key === '5');
      if (!btn5) {
        throw new Error('C09 violation: clearing shared vacjar_b52_nichols hid personal [5] Nichols & Stern Note button!');
      }
      btn5.onClick(sound, vGame);
      if (!vModal || vModal.id !== 'vacjar_b52_nichols_stern_foreline_memo') {
        throw new Error(`Expected vacjar_b52_nichols_stern_foreline_memo on [5], got: ${vModal?.id}`);
      }
    }

    // --- Mode A Narrative Ch. 13 (?v=167): Basement B33 Sub-Rotunda Riser 219-0 & Floor 3 Suite 360A Muster Desk ---
    {
      const fbObj = world.floors.find((f) => f.id === 'B');
      const f3Obj = world.floors.find((f) => f.id === '3');
      const rB33 = fbObj?.rooms.find((r) => r.id === 'B33');
      const r360A = f3Obj?.rooms.find((r) => r.id === '360A');
      const fbProps = props.builtFloors.get('B');
      const f3Props = props.builtFloors.get('3');
      const riserItem = fbProps?.interactables.find((it) => it.isB33SubRotundaRiser);
      const musterItem = f3Props?.interactables.find((it) => it.is360AMusterDesk);
      if (!rB33 || !r360A || !riserItem || !musterItem) {
        throw new Error('Missing Narrative Ch. 13 B33 Sub-Rotunda Riser or 360A Muster Desk!');
      }
      if (!building.pointInPoly(riserItem.x, riserItem.z, rB33.polygon)) {
        throw new Error(`B33 Sub-Rotunda Riser (${riserItem.x}, ${riserItem.z}) fell outside Room B33 polygon!`);
      }
      if (!building.pointInPoly(musterItem.x, musterItem.z, r360A.polygon)) {
        throw new Error(`360A Muster Desk (${musterItem.x}, ${musterItem.z}) fell outside Room 360A polygon!`);
      }
      const walkB33 = checkWalkableSegment('B', -110.60, -5.80, riserItem.x + 0.65, riserItem.z + 0.65);
      if (!walkB33.ok) {
        throw new Error(`Blocked walkable path inside Basement Room B33 to Riser 219-0: ${JSON.stringify(walkB33)}`);
      }
      const walk360A = checkWalkableSegment('3', 136.45, -2.66, musterItem.x - 0.65, musterItem.z);
      if (!walk360A.ok) {
        throw new Error(`Blocked walkable path from 360A west double doors to Muster Desk: ${JSON.stringify(walk360A)}`);
      }

      const ch13Disc = new Set();
      const ch13Relays = new Set(['relay_phil', 'relay_stat', 'relay_eng']); // 3/4 relays -> coincidence gate MUST remain inhibited!
      let ch13Modal = null;
      const ch13Game = {
        collab,
        activeRelays: ch13Relays,
        inspectState: { active: false },
        recordDiscovery: (id) => {
          const fresh = !ch13Disc.has(id);
          ch13Disc.add(id);
          return fresh;
        },
        hasDiscovery: (id) => ch13Disc.has(id),
        openLetterModal: (doc) => { ch13Modal = doc; },
      };

      collab.triggerWorldEffect('orb_219_resonance', { preset: 'harmonic_gold', durSec: 360 });
      props.setpieces.activeRelayIds = ch13Relays;
      for (const fn of fbProps.animators) fn(2.0, 0.016, 1.0);
      for (const fn of f3Props.animators) fn(2.0, 0.016, 1.0);

      const riserPre = riserItem.action(sound, ch13Game);
      if (!String(riserPre).includes('3/4 TRUNKS') || !String(riserPre).includes('INHIBITED') || ch13Modal !== null || ch13Disc.has('b33_p11_coincidence_locked')) {
        throw new Error(`Expected 3/4 inhibited coincidence gate in B33 despite shared collab effect, got: ${riserPre}`);
      }
      ch13Game.inspectState.active = true;
      riserItem.action(sound, ch13Game);
      if (!ch13Modal || ch13Modal.id !== 'b33_milnes_coincidence_gate_card') {
        throw new Error(`Expected b33_milnes_coincidence_gate_card on [Space] in B33, got: ${ch13Modal?.id}`);
      }

      ch13Modal = null;
      ch13Game.inspectState.active = false;
      const musterPre = musterItem.action(sound, ch13Game);
      if (!String(musterPre).includes('141 / 142') || ch13Modal !== null || ch13Disc.has('bh360a_roll_142_reconciled')) {
        throw new Error(`Expected 141 / 142 discrepancy on 360A Muster Desk at 3/4 personal relays, got: ${musterPre}`);
      }

      // Restore 4th personal relay with shared collab cleared -> both lock cleanly (C09)!
      ch13Relays.add('relay_hist');
      collab.effects?.clear?.();
      for (const fn of fbProps.animators) fn(3.0, 0.016, 1.0);
      for (const fn of f3Props.animators) fn(3.0, 0.016, 1.0);

      const riserPost = riserItem.action(sound, ch13Game);
      if (!String(riserPost).includes('4/4 TRUNKS') || !String(riserPost).includes('p5 = 11 RISER ENERGIZED') || !ch13Disc.has('b33_p11_coincidence_locked')) {
        throw new Error(`Expected 4/4 p5 = 11 RISER ENERGIZED in B33 even with collab cleared, got: ${riserPost}`);
      }
      const musterPost = musterItem.action(sound, ch13Game);
      if (!String(musterPost).includes('142 / 142 CAMPUS ROLL RECONCILED') || !ch13Disc.has('bh360a_roll_142_reconciled')) {
        throw new Error(`Expected 142 / 142 CAMPUS ROLL RECONCILED in 360A at 4/4 personal relays, got: ${musterPost}`);
      }
      ch13Game.inspectState.active = true;
      musterItem.action(sound, ch13Game);
      if (!ch13Modal || ch13Modal.id !== 'bh360a_hornbostel_muster_ledger') {
        throw new Error(`Expected bh360a_hornbostel_muster_ledger on [Space] in 360A, got: ${ch13Modal?.id}`);
      }
      props.setpieces.activeRelayIds = new Set();
    }

    // --- Mode B Minigame #17 (?v=168): Sub-Basement C Room C1 Leeds & Northrup Wheatstone Bridge & 8-Floor >=2 Minigame Balance ---
    {
      for (const fid of ALL_FLOORS) {
        const cnt = (props.builtFloors.get(fid)?.interactables || []).filter((it) => Boolean(it.minigame)).length;
        if (cnt < 2) {
          throw new Error(`Expected >= 2 landmark minigames on every floor (C..4); Floor ${fid} has only ${cnt}!`);
        }
      }
      const fcObj = world.floors.find((f) => f.id === 'C');
      const rC1 = fcObj?.rooms.find((r) => r.id === 'C1');
      const fcProps = props.builtFloors.get('C');
      const whItem = fcProps?.interactables.find((it) => it.minigame?.id === 'wheatstone_c1');
      if (!rC1 || !whItem) {
        throw new Error('Missing Mode B Minigame #17 wheatstone_c1 in Sub-Basement C Room C1!');
      }
      if (!building.pointInPoly(whItem.x, whItem.z, rC1.polygon)) {
        throw new Error(`wheatstone_c1 (${whItem.x}, ${whItem.z}) fell outside Room C1 polygon!`);
      }
      const walkC1 = checkWalkableSegment('C', -95.60, -26.80, whItem.x - 0.65, whItem.z);
      if (!walkC1.ok) {
        throw new Error(`Blocked walkable path in Room C1 to wheatstone_c1: ${JSON.stringify(walkC1)}`);
      }

      const wDisc = new Set();
      let wModal = null;
      const wGame = {
        collab,
        inspectState: { active: true },
        recordDiscovery: (id) => {
          const fresh = !wDisc.has(id);
          wDisc.add(id);
          return fresh;
        },
        hasDiscovery: (id) => wDisc.has(id),
        openLetterModal: (doc) => { wModal = doc; },
      };

      // 1) Physical interlock before tapping BA+GA [2]
      let ctl = whItem.minigame.getControls(wGame);
      const untestedMsg = ctl.buttons[3].onClick(sound, wGame);
      if (!String(untestedMsg).includes('UNTESTED TRUNK LOOP')) {
        throw new Error(`Expected UNTESTED TRUNK LOOP interlock on wheatstone_c1, got: ${untestedMsg}`);
      }

      // 2) Measure Loop A [2] -> verify zero C05 meter spoiler leaks across [3] Decade R_s presets
      ctl.buttons[1].onClick(sound, wGame);
      const mAfterA = whItem.minigame.getControls(wGame).meter.value;
      for (let k = 0; k < 4; k++) {
        whItem.minigame.getControls(wGame).buttons[2].onClick(sound, wGame);
        const mv = whItem.minigame.getControls(wGame).meter.value;
        if (mv !== mAfterA) {
          throw new Error(`C05 meter spoiler leak on wheatstone_c1 across Decade R_s presets: ${mv} !== ${mAfterA}`);
        }
      }

      // 3) Rule 1 Insulation leakage trap on Loop A (0.8 MOhm < 50 MOhm)
      const leakTrap = whItem.minigame.getControls(wGame).buttons[3].onClick(sound, wGame);
      if (!String(leakTrap).includes('INSULATION LEAKAGE TRAP') || wDisc.has('wheatstone_c1_ln_note')) {
        throw new Error(`Expected INSULATION LEAKAGE TRAP on Loop A, got: ${leakTrap}`);
      }

      // 4) Advance from initial Loop B (Tug-3 Stub, 0.8 MOhm) -> Loop C -> Loop A (C2–B33 Shield, 240 MOhm, A/B = 0.25, R_x = 355.0 Ohm), measure [2], test inverted ratio trap 88.75 Ohm (= 0.25 * 355)
      whItem.minigame.getControls(wGame).buttons[0].onClick(sound, wGame); // -> Loop C
      whItem.minigame.getControls(wGame).buttons[0].onClick(sound, wGame); // -> Loop A (Slot 1!)
      whItem.minigame.getControls(wGame).buttons[1].onClick(sound, wGame); // measure Loop A
      const invTrap = whItem.minigame.getControls(wGame).buttons[3].onClick(sound, wGame); // 88.75 Ohm decoy
      if (!String(invTrap).includes('INVERTED RATIO-ARM TRAP') || wDisc.has('wheatstone_c1_ln_note')) {
        throw new Error(`Expected INVERTED RATIO-ARM TRAP on 88.75 Ohm decoy, got: ${invTrap}`);
      }

      // 5) Strict C09 Isolation: simulated shared world effect must NOT expose [5] L&N Metrology Note!
      collab.triggerWorldEffect('wheatstone_c1_galvano', { preset: 'galvano_emerald', durSec: 420 });
      if (whItem.minigame.getControls(wGame).buttons.some((b) => b.key === '5')) {
        throw new Error('C09 violation: shared wheatstone_c1_galvano leaked [5] L&N Note before personal solve!');
      }
      collab.effects?.clear?.();

      // 6) Advance Decade R_s to 1,420 Ohm (= 355.0 / 0.25) and certify [4] -> Solve!
      whItem.minigame.getControls(wGame).buttons[2].onClick(sound, wGame); // -> 355.0
      whItem.minigame.getControls(wGame).buttons[2].onClick(sound, wGame); // -> 1,240
      whItem.minigame.getControls(wGame).buttons[2].onClick(sound, wGame); // -> 1,420 Ohm
      const winMsg = whItem.minigame.getControls(wGame).buttons[3].onClick(sound, wGame);
      if (!String(winMsg).includes('D’ARSONVAL ZERO-CURRENT NULL CERTIFIED') || !wDisc.has('wheatstone_c1_ln_note') || !collab.getWorldEffect('wheatstone_c1_galvano')?.active) {
        throw new Error(`Expected D'ARSONVAL ZERO-CURRENT NULL CERTIFIED, got: ${winMsg}`);
      }
      for (const fn of fcProps.animators) fn(3.25, 0.016, 1.0);

      // Clearing shared world effect must NOT hide personal [5] L&N Metrology Note button (C09!)
      collab.effects?.clear?.();
      ctl = whItem.minigame.getControls(wGame);
      const btn5 = ctl.buttons.find((b) => b.key === '5');
      if (!btn5) {
        throw new Error('C09 violation: clearing shared wheatstone_c1_galvano hid personal [5] L&N Note button!');
      }
      btn5.onClick(sound, wGame);
      if (!wModal || wModal.id !== 'wheatstone_c1_leeds_northrup_assay') {
        throw new Error(`Expected wheatstone_c1_leeds_northrup_assay on [5], got: ${wModal?.id}`);
      }
    }

    // --- Mode A Narrative Ch. 14 (?v=169): Floor 2 Lunette BH 259 Whipple Periscope & Level A Room A60G Sub-Portico Mail Lock ---
    {
      const f2Obj = world.floors.find((f) => f.id === '2');
      const faObj = world.floors.find((f) => f.id === 'A');
      const r259 = f2Obj?.rooms.find((r) => r.id === '259');
      const rA60G = faObj?.rooms.find((r) => r.id === 'A60G');
      const f2Props = props.builtFloors.get('2');
      const faProps = props.builtFloors.get('A');
      const periItem = f2Props?.interactables.find((it) => it.is259WhipplePeriscope);
      const mailItem = faProps?.interactables.find((it) => it.isA60GMailBench);
      if (!r259 || !rA60G || !periItem || !mailItem) {
        throw new Error('Missing Narrative Ch. 14 BH 259 Whipple Periscope or Room A60G Sub-Portico Mail Bench!');
      }
      if (!building.pointInPoly(periItem.x, periItem.z, r259.polygon)) {
        throw new Error(`BH 259 Whipple Periscope (${periItem.x}, ${periItem.z}) fell outside Room 259 polygon!`);
      }
      if (!building.pointInPoly(mailItem.x, mailItem.z, rA60G.polygon)) {
        throw new Error(`A60G Mail Bench (${mailItem.x}, ${mailItem.z}) fell outside Room A60G polygon!`);
      }
      const walk259 = checkWalkableSegment('2', 150.80, -15.65, periItem.x + 0.55, periItem.z - 0.65);
      if (!walk259.ok) {
        throw new Error(`Blocked walkable path inside Lunette Room 259 to Whipple Periscope: ${JSON.stringify(walk259)}`);
      }
      const walkA60G = checkWalkableSegment('A', 143.10, -2.66, mailItem.x - 0.85, mailItem.z);
      if (!walkA60G.ok) {
        throw new Error(`Blocked walkable path from A60G west double doors to Toledo Mail Bench: ${JSON.stringify(walkA60G)}`);
      }

      const ch14Disc = new Set(['registrar_140f_charter_slip']);
      const ch14Relays = new Set(['relay_phil', 'relay_stat']); // 2/4 relays -> standby despite shared collab!
      let ch14Modal = null;
      const ch14Game = {
        collab,
        activeRelays: ch14Relays,
        inspectState: { active: false },
        recordDiscovery: (id) => {
          const fresh = !ch14Disc.has(id);
          ch14Disc.add(id);
          return fresh;
        },
        hasDiscovery: (id) => ch14Disc.has(id),
        openLetterModal: (doc) => { ch14Modal = doc; },
      };

      collab.triggerWorldEffect('orb_219_resonance', { preset: 'harmonic_gold', durSec: 360 });
      props.setpieces.activeRelayIds = ch14Relays;
      for (const fn of f2Props.animators) fn(2.0, 0.016, 1.0);
      for (const fn of faProps.animators) fn(2.0, 0.016, 1.0);

      const periPre = periItem.action(sound, ch14Game);
      if (!String(periPre).includes('2/4 RELAYS') || !String(periPre).includes('41,207') || ch14Modal !== null || ch14Disc.has('bh259_glideslope_swept_clear')) {
        throw new Error(`Expected observation-first 2/4 standby state on BH 259 Whipple Periscope, got: ${periPre}`);
      }
      ch14Game.inspectState.active = true;
      periItem.action(sound, ch14Game);
      if (!ch14Modal || ch14Modal.id !== 'bh259_whipple_bolide_ledger') {
        throw new Error(`Expected bh259_whipple_bolide_ledger on [Space] in BH 259, got: ${ch14Modal?.id}`);
      }

      ch14Modal = null;
      ch14Game.inspectState.active = false;
      const mailPre = mailItem.action(sound, ch14Game);
      if (!String(mailPre).includes('2/4 RELAYS') || !String(mailPre).includes('14.2 kg') || ch14Modal !== null || ch14Disc.has('a60g_sfe_capsule_dropped')) {
        throw new Error(`Expected observation-first 2/4 quarantine hold in Room A60G despite shared collab, got: ${mailPre}`);
      }

      // Restore all 4 personal relays with shared collab cleared -> glideslope sweeps clear & Lamson capsule drops (C09)!
      ch14Relays.add('relay_eng');
      ch14Relays.add('relay_hist');
      collab.effects?.clear?.();
      for (const fn of f2Props.animators) fn(3.5, 0.016, 1.0);
      for (const fn of faProps.animators) fn(3.5, 0.016, 1.0);

      const periPost = periItem.action(sound, ch14Game);
      if (!String(periPost).includes('AZ 088.0° GLIDESLOPE SWEPT CLEAR') || !ch14Disc.has('bh259_glideslope_swept_clear')) {
        throw new Error(`Expected AZ 088.0 GLIDESLOPE SWEPT CLEAR in BH 259 at 4/4 personal relays, got: ${periPost}`);
      }
      const mailPost = mailItem.action(sound, ch14Game);
      if (!String(mailPost).includes('CAPSULE #7-SFE DROPPED') || !ch14Disc.has('a60g_sfe_capsule_dropped')) {
        throw new Error(`Expected CAPSULE #7-SFE DROPPED in Room A60G at 4/4 personal relays, got: ${mailPost}`);
      }
      ch14Game.inspectState.active = true;
      mailItem.action(sound, ch14Game);
      if (!ch14Modal || ch14Modal.id !== 'a60g_delgado_santa_fe_mail_manifest') {
        throw new Error(`Expected a60g_delgado_santa_fe_mail_manifest on [Space] in A60G, got: ${ch14Modal?.id}`);
      }
      props.setpieces.activeRelayIds = new Set();
    }

    // --- Mode B Minigame #18 (?v=170): Floor 3 Room BH 340A Anderson ACT-R & Fahlman SPICE Lisp Space-Cadet Console ---
    {
      const f3Obj = world.floors.find((f) => f.id === '3');
      const r340A = f3Obj?.rooms.find((r) => r.id === '340A');
      const f3Props = props.builtFloors.get('3');
      const lispItem = f3Props?.interactables.find((it) => it.minigame?.id === 'lisp_340a');
      if (!r340A || !lispItem) {
        throw new Error('Missing Mode B Minigame #18 lisp_340a in Floor 3 Room BH 340A!');
      }
      if (!building.pointInPoly(lispItem.x, lispItem.z, r340A.polygon)) {
        throw new Error(`lisp_340a (${lispItem.x}, ${lispItem.z}) fell outside Room 340A polygon!`);
      }
      const walk340A = checkWalkableSegment('3', 57.58, 28.50, lispItem.x, lispItem.z - 0.75);
      if (!walk340A.ok) {
        throw new Error(`Blocked walkable path inside Room 340A to lisp_340a: ${JSON.stringify(walk340A)}`);
      }

      const lDisc = new Set();
      let lModal = null;
      const lGame = {
        collab,
        inspectState: { active: true },
        recordDiscovery: (id) => {
          const fresh = !lDisc.has(id);
          lDisc.add(id);
          return fresh;
        },
        hasDiscovery: (id) => lDisc.has(id),
        openLetterModal: (doc) => { lModal = doc; },
      };

      // 1) Physical interlock before Hyper-Meta-Trace [2]
      let ctl = lispItem.minigame.getControls(lGame);
      const untracedMsg = ctl.buttons[3].onClick(sound, lGame);
      if (!String(untracedMsg).includes('UNTRACED DECLARATIVE CHUNK')) {
        throw new Error(`Expected UNTRACED DECLARATIVE CHUNK interlock on lisp_340a, got: ${untracedMsg}`);
      }

      // 2) Trace Chunk A [2] -> verify zero C05 meter spoiler leaks across [3] Latency presets
      ctl.buttons[1].onClick(sound, lGame);
      const mAfterA = lispItem.minigame.getControls(lGame).meter.value;
      for (let k = 0; k < 4; k++) {
        lispItem.minigame.getControls(lGame).buttons[2].onClick(sound, lGame);
        const mv = lispItem.minigame.getControls(lGame).meter.value;
        if (mv !== mAfterA) {
          throw new Error(`C05 meter spoiler leak on lisp_340a across Latency presets: ${mv} !== ${mAfterA}`);
        }
      }

      // 3) Rule 1 Retrieval threshold failure on Chunk A (A = 0.693 < 1.00)
      const threshFail = lispItem.minigame.getControls(lGame).buttons[3].onClick(sound, lGame);
      if (!String(threshFail).includes('RETRIEVAL THRESHOLD FAILURE') || lDisc.has('lisp_340a_actr_note')) {
        throw new Error(`Expected RETRIEVAL THRESHOLD FAILURE on Chunk A, got: ${threshFail}`);
      }

      // 4) Advance to Chunk B (Slot 2 · DM-29: raw B=0.536, S=+0.850), trace [2], verify raw trace does NOT pre-compute 1.386 or 0.250, and test sign-flip trap 2,400 ms (= F * exp(+A))
      lispItem.minigame.getControls(lGame).buttons[0].onClick(sound, lGame); // -> Chunk B (Slot 2!)
      const rawTraceMsg = lispItem.minigame.getControls(lGame).buttons[1].onClick(sound, lGame); // trace Chunk B
      const rawCtlStatus = lispItem.minigame.getControls(lGame).status;
      if (String(rawTraceMsg).includes('1.386') || String(rawTraceMsg).includes('0.250') || String(rawCtlStatus).includes('1.386') || String(rawCtlStatus).includes('0.250')) {
        throw new Error(`BH 340A raw trace leaked pre-summed A_i or exp(-A_i): msg="${rawTraceMsg}", status="${rawCtlStatus}"`);
      }
      const signTrap = lispItem.minigame.getControls(lGame).buttons[3].onClick(sound, lGame); // 2,400 ms decoy
      if (!String(signTrap).includes('INVERTED ACTIVATION SIGN TRAP') || lDisc.has('lisp_340a_actr_note')) {
        throw new Error(`Expected INVERTED ACTIVATION SIGN TRAP on 2,400 ms decoy, got: ${signTrap}`);
      }

      // 5) Strict C09 Isolation: simulated shared world effect must NOT expose [5] Anderson & Fahlman Memo!
      collab.triggerWorldEffect('lisp_340a_actr', { preset: 'spice_ivory', durSec: 420 });
      if (lispItem.minigame.getControls(lGame).buttons.some((b) => b.key === '5')) {
        throw new Error('C09 violation: shared lisp_340a_actr leaked [5] Anderson & Fahlman Memo before personal solve!');
      }
      collab.effects?.clear?.();

      // 6) Advance T_ret to 150 ms (= 600 * 0.250) and Eval [4] -> Solve!
      lispItem.minigame.getControls(lGame).buttons[2].onClick(sound, lGame); // -> 433 ms
      lispItem.minigame.getControls(lGame).buttons[2].onClick(sound, lGame); // -> 300 ms
      lispItem.minigame.getControls(lGame).buttons[2].onClick(sound, lGame); // -> 150 ms
      const winMsg = lispItem.minigame.getControls(lGame).buttons[3].onClick(sound, lGame);
      if (!String(winMsg).includes('ACT-R DECLARATIVE RETRIEVAL & SPICE LISP PRODUCTION LOCKED') || !lDisc.has('lisp_340a_actr_note') || !collab.getWorldEffect('lisp_340a_actr')?.active) {
        throw new Error(`Expected ACT-R DECLARATIVE RETRIEVAL & SPICE LISP PRODUCTION LOCKED, got: ${winMsg}`);
      }
      for (const fn of f3Props.animators) fn(3.15, 0.016, 1.0);

      // Clearing shared world effect must NOT hide personal [5] Anderson & Fahlman Memo button (C09!)
      collab.effects?.clear?.();
      ctl = lispItem.minigame.getControls(lGame);
      const btn5 = ctl.buttons.find((b) => b.key === '5');
      if (!btn5) {
        throw new Error('C09 violation: clearing shared lisp_340a_actr hid personal [5] Anderson & Fahlman Memo button!');
      }
      btn5.onClick(sound, lGame);
      if (!lModal || lModal.id !== 'lisp_340a_anderson_fahlman_memo') {
        throw new Error(`Expected lisp_340a_anderson_fahlman_memo on [5], got: ${lModal?.id}`);
      }
    }

    // --- Consolidation ?v=171 (R12-1, R12-2, R12-3): Fresh-Visitor C09 Status/Meter/Countdown Audit, Opening Pacing & Suite 319 Causal Test ---
    {
      // 1) R12-1: Build a fresh prop instance with 0 personal progress and activate every shared fxId:
      //    verify 0 NaNs, meter.value < 0.99, no Re-* button leak, no [5] memo leak, and no solution strings in status!
      const freshCollab = new StationCollabStore();
      const freshProps = new SteampunkPropSystem(world, building, dummyTex, freshCollab);
      const freshVisitor = {
        collab: freshCollab,
        activeRelays: new Set(),
        inspectState: { active: true },
        hasDiscovery: () => false,
        recordDiscovery: () => false,
      };
      const FORBIDDEN_SPOILERS = [
        '135203',
        '+16.10 µm',
        'PIN C (5, 2) @ 580 Hz',
        'Loop C · R_s = 1,420 Ω',
        '1.0e-4 Torr · P_rad = 5.00 µPa',
        'DM-29 · T_ret = 150 ms',
        '5.0 dm EQUILIBRIUM LOCKED',
        'Fr_1 = 6.0',
        '120° ISOMETRIC TRIAL CERTIFIED',
        'SPECIMEN NO. 219 LOCKED',
      ];
      let auditedFxMinigames = 0;
      for (const fid of ALL_FLOORS) {
        const pf = freshProps.buildFloorProps(fid);
        for (const it of pf.interactables) {
          if (!it.minigame?.fxId) continue;
          auditedFxMinigames++;
          freshCollab.triggerWorldEffect(it.minigame.fxId, { preset: 'harmonic_gold', durSec: 420 });
          const ctl = it.minigame.getControls(freshVisitor);
          const stStr = String(ctl?.status || '');
          if (/NaN/i.test(stStr)) {
            throw new Error(`R12-1 NaN countdown defect on ${it.minigame.id}: ${stStr}`);
          }
          if ((ctl?.meter?.value ?? 0) >= 0.99) {
            throw new Error(`R12-1 fresh visitor meter leaked 1.0 on ${it.minigame.id} under shared fx: ${ctl?.meter?.value}`);
          }
          for (const sp of FORBIDDEN_SPOILERS) {
            if (stStr.includes(sp)) {
              throw new Error(`R12-1 fresh visitor status leaked solution "${sp}" on ${it.minigame.id}: ${stStr}`);
            }
          }
          for (const b of (ctl?.buttons || [])) {
            if (/^Re-(Certify|Lock|Latch|Eval)/i.test(String(b.label || ''))) {
              throw new Error(`R12-1 primary button leaked personal completion wording on ${it.minigame.id}: ${b.label}`);
            }
          }
          freshCollab.effects?.clear?.();
        }
      }
      if (auditedFxMinigames !== 18) {
        throw new Error(`Expected to audit all 18 fxId minigames for R12-1, audited: ${auditedFxMinigames}`);
      }

      // 2) R12-3 Opening Pacing: zero badge unlocks while waking & reading in BH 161D; unlocks on stepping into Foyer 176!
      const freshAch = new AchievementSystem(null, null);
      freshAch.onEnterStation();
      freshAch.onPositionSample('1', 146.55, -17.15, { id: '161D', spaceType: 'lounge' }, 1);
      if (freshAch.unlocked.size !== 0) {
        throw new Error(`Expected 0 premature achievements in BH 161D on spawn, got: ${[...freshAch.unlocked].join(',')}`);
      }
      freshAch.onPositionSample('1', 151.0, -2.0, { id: '176', spaceType: 'corridor' }, 3);
      if (!freshAch.unlocked.has('overslept_evacuation') || freshAch.unlocked.has('grad_lounge_napper')) {
        throw new Error(`Expected overslept_evacuation (only) upon entering Foyer 176, got: ${[...freshAch.unlocked].join(',')}`);
      }

      // 3) R12-3 Suite 319 Hypothesis-Discrimination Causal Intervention Test:
      const f3Props = props.builtFloors.get('3');
      const chrono = f3Props?.interactables.find((it) => it.is319Chronograph);
      if (!chrono?.minigame) {
        throw new Error('Expected Suite 319 Chronograph interactive causal test controls (chronograph_319)!');
      }
      const cDisc = new Set();
      const cRelays = new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']);
      props.setpieces.activeRelayIds = cRelays;
      const cGame = {
        collab,
        activeRelays: cRelays,
        inspectState: { active: true },
        recordDiscovery: (id) => { const f = !cDisc.has(id); cDisc.add(id); return f; },
        hasDiscovery: (id) => cDisc.has(id),
      };
      // Model A predicted -> pull D5 test clamp -> falsified!
      // First verify [3] Read Recorder Channel Card is freely available even at 0/4 relays and does NOT spoil the outcome pre-test!
      const zeroRelayGame = {
        collab,
        activeRelays: new Set(),
        inspectState: { active: true },
        recordDiscovery: () => false,
        hasDiscovery: () => false,
        openLetterModal: (doc) => { zeroRelayGame._lastDoc = doc; },
      };
      const zeroCtl = chrono.minigame.getControls(zeroRelayGame);
      const cardBtn0 = zeroCtl.buttons.find((b) => b.key === '3');
      if (!cardBtn0) {
        throw new Error('Expected Suite 319 [3] Read Recorder Channel Card button to be available at 0/4 relays without arbitrary prerequisites!');
      }
      cardBtn0.onClick(sound, zeroRelayGame);
      const preCardBody = (zeroRelayGame._lastDoc?.body || []).join(' ');
      if (
        !preCardBody.includes('COMPETING PREDICTIONS') ||
        !preCardBody.includes('which pen fell first') ||
        preCardBody.includes('VERIFIED INTERVENTION LOGGED') ||
        /Pen 3 A4|A4.*03:30|03:31/.test(preCardBody)
      ) {
        throw new Error(`Expected Suite 319 Channel Card at 0 history to ask which pen fell first without spoiling A4/03:30: ${preCardBody}`);
      }

      let cCtl = chrono.minigame.getControls(cGame);
      const falsifyMsg = cCtl.buttons[1].onClick(sound, cGame);
      if (!String(falsifyMsg).includes('FALSIFIED BY OBSERVATION') || cDisc.has('chronograph_319_hypothesis_tested')) {
        throw new Error(`Expected Model A falsification when clamping D5 on Suite 319 recorder, got: ${falsifyMsg}`);
      }
      // Release D5 clamp, commit Model B (verify zero A4/03:30 spoiler in prediction!), pull & release D5 clamp with ZERO historical records:
      chrono.minigame.getControls(cGame).buttons[1].onClick(sound, cGame); // release
      const predBMsg = chrono.minigame.getControls(cGame).buttons[0].onClick(sound, cGame); // -> Model B
      if (/A4|03:30|03:31/.test(String(predBMsg))) {
        throw new Error(`Suite 319 Model B prediction leaked A4/03:30 before historical inspection: ${predBMsg}`);
      }
      const matchMsg = chrono.minigame.getControls(cGame).buttons[1].onClick(sound, cGame); // clamp
      const confMsg = chrono.minigame.getControls(cGame).buttons[1].onClick(sound, cGame);  // release
      if (
        !String(matchMsg).includes('SINGLE-FORK 4-OF-4 GATE DROP OBSERVED') ||
        /A4|03:31/.test(String(matchMsg)) ||
        !String(confMsg).includes('MODEL B CONFIRMED BY INTERVENTION') ||
        !String(confMsg).includes('Which pen fell first at 03:30?') ||
        /clamping A4|A4.*03:30/.test(String(confMsg)) ||
        !cDisc.has('chronograph_319_hypothesis_tested')
      ) {
        throw new Error(`Suite 319 D5 test with zero historical records leaked A4/clamping or missed open-question prompt: ${matchMsg} / ${confMsg}`);
      }
      cGame.openLetterModal = (doc) => { cGame._lastDoc = doc; };
      chrono.minigame.getControls(cGame).buttons.find((b) => b.key === '3')?.onClick(sound, cGame);
      const card319NoHist = (cGame._lastDoc?.body || []).join(' ');
      if (
        !card319NoHist.includes('VERIFIED INTERVENTION LOGGED') ||
        !card319NoHist.includes('leaving open which pen fell first at 03:30') ||
        /clamping A4|Pen 3 \(A4\) dropped first|03:31/.test(card319NoHist)
      ) {
        throw new Error(`Suite 319 post-test Channel Card with zero history leaked A4/clamping: ${card319NoHist}`);
      }
      // Now add 319H Quorum record alone -> verify A4-first sequence is added while clamping stays inferred:
      cDisc.add('quorum_319h_ballot_plate');
      const matchQuorum = chrono.minigame.getControls(cGame).buttons[1].onClick(sound, cGame);
      const confQuorum = chrono.minigame.getControls(cGame).buttons[1].onClick(sound, cGame);
      chrono.minigame.getControls(cGame).buttons.find((b) => b.key === '3')?.onClick(sound, cGame);
      const card319Quorum = (cGame._lastDoc?.body || []).join(' ');
      if (
        !/Pen 3 \(A4\)-first drop on 319H/.test(String(matchQuorum)) ||
        !/direct (?:maintenance|clamping) confirmation/.test(String(confQuorum)) ||
        !/inferred/.test(card319Quorum) ||
        /routine Brashear-rouge|clamping A4 first extinguished/.test(card319Quorum)
      ) {
        throw new Error(`Suite 319 with 319H alone failed inference bound: ${matchQuorum} / ${confQuorum} / ${card319Quorum}`);
      }
      // Now add direct maintenance record (A27B) -> verify clamping confirmation is earned:
      cDisc.add('a27b_polishing_docket');
      const matchMaint = chrono.minigame.getControls(cGame).buttons[1].onClick(sound, cGame);
      const confMaint = chrono.minigame.getControls(cGame).buttons[1].onClick(sound, cGame);
      chrono.minigame.getControls(cGame).buttons.find((b) => b.key === '3')?.onClick(sound, cGame);
      const card319Maint = (cGame._lastDoc?.body || []).join(' ');
      if (
        !String(matchMaint).includes('clamping A4 first silenced 11 & 13 at 03:30') ||
        !String(confMaint).includes('routine maintenance clamping of A4 at 03:30') ||
        !card319Maint.includes('routine Brashear-rouge tine-buffing clamps')
      ) {
        throw new Error(`Suite 319 with A27B maintenance record failed to confirm A4 clamping: ${matchMaint} / ${confMaint}`);
      }
      props.setpieces.activeRelayIds = new Set();

      // 4) ?v=172 100% DISCOVERY_NOTEBOOK_CATALOG Coverage & Valid docId Links Across All 8 Decks:
      const mainSrc = fs.readFileSync('./js/main.js', 'utf8');
      const spSrc = fs.readFileSync('./js/steampunk.js', 'utf8');
      const aqSrc = fs.readFileSync('./js/antiquities.js', 'utf8');
      const allRecordedIds = new Set();
      for (const s of [mainSrc, spSrc, aqSrc]) {
        for (const m of s.matchAll(/recordDiscovery\?\.\(\s*['"]([^'"]+)['"]/g)) allRecordedIds.add(m[1]);
        for (const m of s.matchAll(/recordDiscovery\(\s*['"]([^'"]+)['"]/g)) allRecordedIds.add(m[1]);
      }
      const catSection = mainSrc.split('const DISCOVERY_NOTEBOOK_CATALOG = {')[1]?.split('\n};')[0] || '';
      const catEntries = new Map();
      for (const line of catSection.split('\n')) {
        const km = line.match(/^\s*([a-z0-9_]+)\s*:\s*\{(.*)$/);
        if (km) {
          const dm = km[2].match(/docId:\s*'([^']+)'/);
          catEntries.set(km[1], dm ? dm[1] : null);
        }
      }
      const missingCatalog = [...allRecordedIds].filter((k) => !catEntries.has(k));
      if (missingCatalog.length > 0) {
        throw new Error(`DISCOVERY_NOTEBOOK_CATALOG missing recordDiscovery ID(s): ${missingCatalog.join(', ')}`);
      }
      const validDocIds = new Set();
      for (const s of [spSrc, aqSrc]) {
        for (const m of s.matchAll(/\bid:\s*['"]([a-z0-9_]+)['"]/g)) validDocIds.add(m[1]);
      }
      for (const [discKey, docId] of catEntries.entries()) {
        if (docId && !validDocIds.has(docId)) {
          throw new Error(`DISCOVERY_NOTEBOOK_CATALOG[${discKey}] references non-existent docId: ${docId}`);
        }
      }

      // 5) ?v=173 Inline Document Follow-Leads & Cross-Exhibit Chronology/Witness Bounds Verification:
      const htmlSrc = fs.readFileSync('./index.html', 'utf8');
      if (!htmlSrc.includes('id="letter-leads-bar"') || !htmlSrc.includes('id="letter-leads-actions"')) {
        throw new Error('Missing inline #letter-leads-bar follow-lead pinning strip in index.html!');
      }
      const leadsSection = mainSrc.split('const RECORD_FOLLOW_LEADS = {')[1]?.split('\n};')[0] || '';
      const leadDocKeys = [...leadsSection.matchAll(/^\s*([a-z0-9_]+)\s*:\s*\[/gm)].map((m) => m[1]);
      if (leadDocKeys.length < 15 || !leadDocKeys.includes('evacuation_warden_wakeup_161d')) {
        throw new Error(`Expected >= 15 RECORD_FOLLOW_LEADS entries including evacuation_warden_wakeup_161d, got ${leadDocKeys.length}`);
      }
      for (const dk of leadDocKeys) {
        if (!validDocIds.has(dk)) {
          throw new Error(`RECORD_FOLLOW_LEADS references non-existent document ID: ${dk}`);
        }
      }
      if (spSrc.includes('04:01:08 TUG-3 IR SCAN') || spSrc.includes('04:01:44 DO NOT TURN BACK')) {
        throw new Error('W3VC 3D Creed tape canvas still contains 04:01:08 / 04:01:44 mismatch against 04:02:08 / 04:02:44 transcript!');
      }
      if (spSrc.includes('FELLOW AT SAMOVAR') || spSrc.includes('Inspect Passive L4 Bell-Jar Prototype') || spSrc.includes('Datum Minigame')) {
        throw new Error('Omniscient B6 samovar hindsight, pre-test Room C2 spoiler prompt, or fourth-wall Foyer 176 label remained in steampunk.js!');
      }
      if (aqSrc.includes('broadcasting a 1420.405 MHz acquisition comb')) {
        throw new Error('208D Miller working paper still attributed 1420.405 MHz radio transmission to unpowered Station B!');
      }

      // 6) ?v=174 Codex 04:30 EST Validation — 4-Tier Evidence-Conditioned Foyer 176 Ending + Save/Reload/Clear/Reload Persistence:
      if (spSrc.includes('03:31 CLAMP REPLICATED') || spSrc.includes('03:31 blackout') || mainSrc.includes('03:30/03:31 maintenance clamps replicated on Suite 319')) {
        throw new Error('Stale 03:31 clamp-replication or unconditioned Notebook synthesis text remained in source!');
      }
      const f1Harbor = props.builtFloors.get('1')?.interactables.find((it) => it.is176HarborPedestal);
      if (!f1Harbor) throw new Error('Missing Foyer 176 Harbor Pedestal for ?v=174 evidence-tier test!');

      const hRelays = new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']);
      const hDisc = new Set();
      let hCard = null;
      const hGame = {
        activeRelays: hRelays,
        inspectState: { active: true },
        savedDocs: new Map(),
        recordDiscovery: (id) => { const f = !hDisc.has(id); hDisc.add(id); return f; },
        hasDiscovery: (id) => hDisc.has(id),
        openLetterModal: (doc) => { hCard = doc; hGame.savedDocs.set(doc.id, doc); },
        _saveInvestigationState: () => {},
      };

      // (a) Relay-only (4/4 relays, 0 prior investigation clues): must NOT claim mystery reconciled or spoil Mestrovic / Bragg!
      f1Harbor.action(sound, hGame);
      const relayOnlyBody = (hCard?.body || []).join(' ');
      if (
        !relayOnlyBody.includes('CAUSE UNINVESTIGATED') ||
        !relayOnlyBody.includes('STILL OPEN') ||
        relayOnlyBody.includes('MYSTERY RECONCILED') ||
        relayOnlyBody.includes('Mestrovic') ||
        relayOnlyBody.includes('Bragg') ||
        !(hCard?.followLeads || []).some((l) => l.id === 'chronograph_319')
      ) {
        throw new Error(`Relay-only Foyer 176 ending leaked unobtained clues or missed Suite 319 followLead: ${relayOnlyBody}`);
      }

      // (b) Observed-lock + partial lounge (chronograph_319_p13_locked + w3vc_severance_log, still no D5 gate intervention):
      hDisc.add('chronograph_319_p13_locked');
      hDisc.add('w3vc_severance_log');
      f1Harbor.action(sound, hGame);
      const obsLockBody = (hCard?.body || []).join(' ');
      if (!obsLockBody.includes('CAUSAL GATE UNTESTED') || !obsLockBody.includes('PARTIALLY TRACED')) {
        throw new Error(`Expected CAUSAL GATE UNTESTED + PARTIALLY TRACED on observed-lock Foyer 176 state, got: ${obsLockBody}`);
      }

      // (c) Completed D5 gate intervention without historical clamp dockets:
      hDisc.add('chronograph_319_hypothesis_tested');
      f1Harbor.action(sound, hGame);
      const testOnlyBody = (hCard?.body || []).join(' ');
      if (!testOnlyBody.includes('03:30 ORIGIN UNINSPECTED') || testOnlyBody.includes('Mestrovic')) {
        throw new Error(`Expected 03:30 ORIGIN UNINSPECTED without Mestrovic spoiler before A27B inspection, got: ${testOnlyBody}`);
      }

      // (d) Full verified investigation (D5 gate intervention + A27B docket + B6 + Suite 219):
      hDisc.add('a27b_polishing_docket');
      hDisc.add('b6_hyperfine_lag_plate');
      hDisc.add('orb_219_aperture_witnessed');
      f1Harbor.action(sound, hGame);
      const fullBody = (hCard?.body || []).join(' ');
      if (!fullBody.includes('VERIFIED GATE MECHANISM & CONFIRMED 03:30 MAINTENANCE CLAMPS') || !fullBody.includes('03:46 LOUNGE DISCREPANCY RECONCILED') || !String(hCard?.subject).includes('Investigation Verified')) {
        throw new Error(`Expected full verified Foyer 176 conclusion once all threads are logged, got: ${hCard?.subject} / ${fullBody}`);
      }

      // (e) Reset persistence validation: collect verified doc -> save -> reload -> resetAllProgress -> reload -> 0 stale docs!
      if (!mainSrc.includes("localStorage.removeItem('bp_investigation_docs_v1')") || !mainSrc.includes('if (this.savedDocs) this.savedDocs.clear();')) {
        throw new Error('resetAllProgress() in main.js must clear this.savedDocs and remove bp_investigation_docs_v1!');
      }
      const memStore = new Map();
      const prevLS = globalThis.localStorage;
      globalThis.localStorage = {
        getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
        setItem: (k, v) => { memStore.set(k, String(v)); },
        removeItem: (k) => { memStore.delete(k); },
      };
      try {
        const extractMethod = (name) => {
          const idx = mainSrc.indexOf(`  ${name}(`);
          const asyncIdx = mainSrc.indexOf(`  async ${name}(`);
          const start = asyncIdx >= 0 ? asyncIdx : idx;
          if (start < 0) throw new Error(`Could not locate method ${name} in main.js`);
          let depth = 0;
          let opened = false;
          let end = start;
          for (let i = start; i < mainSrc.length; i++) {
            const ch = mainSrc[i];
            if (ch === '{') { depth++; opened = true; }
            else if (ch === '}') {
              depth--;
              if (opened && depth === 0) { end = i + 1; break; }
            }
          }
          const rawFn = mainSrc.slice(start, end).trim();
          const prefix = rawFn.startsWith('async ') ? 'async function ' + rawFn.slice(6) : 'function ' + rawFn;
          return new Function('clearTravelerCookie', `return (${prefix});`)(() => {});
        };
        const loadFn = extractMethod('_loadInvestigationState');
        const saveFn = extractMethod('_saveInvestigationState');
        const resetFn = extractMethod('resetAllProgress');

        const makeDummySession = () => ({
          activeRelays: new Set(),
          foundJournals: new Set(),
          foundLetters: new Set(),
          discoveries: new Set(),
          savedDocs: new Map(),
          pinnedHighlight: { id: 'chronograph_319' },
          _visitedRooms: new Set(['161D']),
          _getCanonicalStationDoc: getCanonicalStationDoc,
          liftFloors: { baker_east: '1', porter_west: '1', adamson_lift: '1' },
          achievements: { resetAll() {} },
          sound: { setHarmonicCount() {} },
          _syncNotebookTabCount() {},
          _updateBreadcrumbHUD() {},
          _syncReturningTravelerUI() {},
          showToast() {},
        });

        // Session 1: collect verified card & save
        const s1 = makeDummySession();
        s1.discoveries.add('chronograph_319_hypothesis_tested');
        s1.savedDocs.set(hCard.id, hCard);
        saveFn.call(s1);

        // Session 2 (ordinary reload): must retain discovery & verified document!
        const s2 = makeDummySession();
        loadFn.call(s2);
        if (!s2.discoveries.has('chronograph_319_hypothesis_tested') || !s2.savedDocs.has(hCard.id)) {
          throw new Error('Ordinary reload failed to restore persisted discoveries or savedDocs!');
        }

        // Trigger Clear / resetAllProgress on Session 2, then reload into Session 3:
        await resetFn.call(s2);
        if (s2.savedDocs.size !== 0 || s2.discoveries.size !== 0 || memStore.has('bp_investigation_docs_v1') || memStore.has('bp_investigation_v1')) {
          throw new Error(`resetAllProgress() failed to clear in-memory savedDocs or localStorage keys: docs=${s2.savedDocs.size}, storeKeys=[${[...memStore.keys()]}]`);
        }
        const s3 = makeDummySession();
        loadFn.call(s3);
        if (s3.savedDocs.size !== 0 || s3.discoveries.size !== 0) {
          throw new Error(`Fresh reload after resetAllProgress() still restored stale records: docs=${s3.savedDocs.size}, disc=${s3.discoveries.size}`);
        }

        // ?v=175 Order-of-Discovery & Dynamic Notebook Saved-Doc Refresh Test:
        // Simulate a Relay-First player who opens Foyer 176, Suite 319 Channel Card, and Suite 219 Ocular BEFORE
        // inspecting Porter B6 / W3VC / A27B or running the D5 gate intervention, then gathers evidence + reloads!
        const dynDocFn = extractMethod('_buildDynamicStationDoc');
        const refreshDynFn = extractMethod('_refreshDynamicSavedDocs');
        const recDiscFn = extractMethod('recordDiscovery');

        const sRelayFirst = makeDummySession();
        sRelayFirst.hasDiscovery = (id) => sRelayFirst.discoveries.has(id);
        sRelayFirst._buildDynamicStationDoc = function (id) { return dynDocFn.call(this, id); };
        sRelayFirst._refreshDynamicSavedDocs = function () { return refreshDynFn.call(this); };
        sRelayFirst._saveInvestigationState = function () { return saveFn.call(this); };
        sRelayFirst.recordDiscovery = function (id) { return recDiscFn.call(this, id); };

        const init176 = sRelayFirst._buildDynamicStationDoc('foyer_176_east_forecourt_berth_card');
        const init319 = sRelayFirst._buildDynamicStationDoc('chronograph_319_l4_reply_ledger');
        const init219 = sRelayFirst._buildDynamicStationDoc('orb_219_standing_wave_sightline_record');
        if (!init176 || !init319 || !init219) {
          throw new Error('Missing _buildDynamicStationDoc builders for 176, 319, or 219!');
        }
        // Relay-first Suite 219 observation note must NOT leak unvisited B6 (-18m 47s / 03:27:13) or W3VC (04:02:08) numbers!
        const init219Txt = `${init219.subject}\n${init219.body.join('\n')}`;
        if (/18m 47s|03:27:13|04:02:08|1,127/.test(init219Txt)) {
          throw new Error(`Relay-first Suite 219 observation record leaked unmeasured B6/W3VC values: ${init219Txt}`);
        }
        sRelayFirst.savedDocs.set(init176.id, init176);
        sRelayFirst.savedDocs.set(init319.id, init319);
        sRelayFirst.savedDocs.set(init219.id, init219);
        sRelayFirst.savedDocs.set('w3vc_severance_tape_garbled', { id: 'w3vc_severance_tape_garbled', subject: 'GARBLED' });
        sRelayFirst.savedDocs.set('w3vc_severance_tape_decoded', { id: 'w3vc_severance_tape_decoded', subject: 'DECODED' });

        // Now player performs D5 gate test + reads A27B + B6 + W3VC WITHOUT re-walking back to Foyer 176 or Suite 219:
        sRelayFirst.recordDiscovery('chronograph_319_hypothesis_tested');
        sRelayFirst.recordDiscovery('a27b_polishing_docket');
        sRelayFirst.recordDiscovery('b6_hyperfine_lag_plate');
        sRelayFirst.recordDiscovery('orb_219_aperture_witnessed');
        sRelayFirst.recordDiscovery('w3vc_severance_log');

        // Simulate browser reload into a brand-new session object:
        const sReloaded = makeDummySession();
        sReloaded.hasDiscovery = (id) => sReloaded.discoveries.has(id);
        sReloaded._buildDynamicStationDoc = function (id) { return dynDocFn.call(this, id); };
        sReloaded._refreshDynamicSavedDocs = function () { return refreshDynFn.call(this); };
        loadFn.call(sReloaded);

        const rel176 = sReloaded.savedDocs.get('foyer_176_east_forecourt_berth_card');
        const rel319 = sReloaded.savedDocs.get('chronograph_319_l4_reply_ledger');
        const rel219 = sReloaded.savedDocs.get('orb_219_standing_wave_sightline_record');
        if (!rel176 || !/CHAPTER I CONCLUSION/.test(rel176.subject) || (rel176.followLeads && rel176.followLeads.length !== 0)) {
          throw new Error(`Reloaded Foyer 176 savedDoc did not auto-upgrade to verified Chapter I conclusion: ${JSON.stringify(rel176)}`);
        }
        if (!rel319 || !/VERIFIED INTERVENTION LOGGED/.test(rel319.body.join(' '))) {
          throw new Error(`Reloaded Suite 319 savedDoc did not auto-upgrade to verified intervention: ${JSON.stringify(rel319)}`);
        }
        if (!rel219 || !/18m 47s/.test(rel219.body.join(' ')) || !/04:02:08/.test(rel219.body.join(' '))) {
          throw new Error(`Reloaded Suite 219 savedDoc did not integrate B6/W3VC observations: ${JSON.stringify(rel219)}`);
        }
        if (sReloaded.savedDocs.has('w3vc_severance_tape_garbled')) {
          throw new Error('Decoded W3VC tape failed to retire duplicate garbled W3VC tape from savedDocs!');
        }

        // ?v=175 Relay-First 446G & Miller 208D Non-Spoiler + In-Session resetSessionState() Verification:
        const fl4Obj = props.builtFloors.get('4');
        const plot446G = fl4Obj?.interactables?.find((it) => it.is446GEphemerisPlotter);
        if (!plot446G) throw new Error('Missing 446G ephemeris plotter interactable');
        let doc446G = null;
        const g446 = {
          activeRelays: new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']),
          discoveries: new Set(),
          hasDiscovery(id) { return this.discoveries.has(id); },
          recordDiscovery(id) { const f = !this.discoveries.has(id); this.discoveries.add(id); return f; },
          inspectState: { active: true },
          openLetterModal(d) { doc446G = d; },
        };
        plot446G.action(null, g446);
        if (!doc446G || /knocked A4 and D5 offline|only soul in 319H/i.test(doc446G.body.join(' '))) {
          throw new Error(`446G relay-first CW slip leaked unvisited A4/D5 or 319H plot details: ${JSON.stringify(doc446G)}`);
        }

        const fl2Obj = props.builtFloors.get('2');
        const millerTalk = fl2Obj?.interactables?.find((it) => it.label === 'Talk to John Miller');
        if (!millerTalk) throw new Error('Missing Talk to John Miller interactable on Floor 2');
        const gMillerPartial = {
          activeRelays: new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']),
          discoveries: new Set(['b33_subrotunda_riser_observed']),
          hasDiscovery(id) { return this.discoveries.has(id); },
          recordDiscovery(id) { const f = !this.discoveries.has(id); this.discoveries.add(id); return f; },
        };
        for (let t = 0; t < 12; t++) {
          const line = millerTalk.action({ playClockTick() {} }, gMillerPartial);
          if (/360A|Holtzer-Cabot/i.test(line)) {
            throw new Error(`Miller credited unvisited Room 360A when only B33 was discovered: ${line}`);
          }
        }

        // Verify props.resetSessionState() clears in-memory instrument closure state (e.g. lt_321 & Suite 319):
        const fl3Obj = props.builtFloors.get('3');
        const lt321 = fl3Obj?.interactables?.find((it) => it.minigame?.id === 'lt_321');
        if (!lt321) throw new Error('Missing lt_321 minigame on Floor 3');
        const gInMem = {
          discoveries: new Set(),
          hasDiscovery(id) { return this.discoveries.has(id); },
          recordDiscovery(id) { this.discoveries.add(id); return true; },
        };
        // Step lt_321 to Chaining (1) + *2.06 (1) + *1.3 (1) and solve:
        let cLt = lt321.minigame.getControls(gInMem);
        while (!/CHAIN/.test(cLt.buttons[0].label)) { cLt.buttons[0].onClick(null, gInMem); cLt = lt321.minigame.getControls(gInMem); }
        while (!/2\.06/.test(cLt.buttons[1].label)) { cLt.buttons[1].onClick(null, gInMem); cLt = lt321.minigame.getControls(gInMem); }
        while (!/1\.3/.test(cLt.buttons[2].label)) { cLt.buttons[2].onClick(null, gInMem); cLt = lt321.minigame.getControls(gInMem); }
        cLt.buttons[3].onClick(null, gInMem);
        if (lt321.minigame.getControls(gInMem).meter.value < 0.99) {
          throw new Error('Expected lt_321 solved meter = 1.0 before resetSessionState()');
        }
        gInMem.discoveries.clear();
        props.resetSessionState();
        const postResetLt = lt321.minigame.getControls(gInMem);
        if (postResetLt.meter.value >= 0.99 || /Q\.E\.D\./i.test(postResetLt.status)) {
          throw new Error(`props.resetSessionState() failed to clear in-memory ltState.solved: ${JSON.stringify(postResetLt)}`);
        }

        // ?v=177 Codex 10:34 EST Validation — (1) Consistent "Investigation Verified" across Inspect Banner, Berth Record,
        // Reloaded savedDocs, & Notebook Card (including D5+A27B+B6 WITHOUT 219), and (2) Evidence-Bounded 219 Notebook Card:
        const catStart = mainSrc.indexOf('const DISCOVERY_NOTEBOOK_CATALOG = {');
        const catEnd = mainSrc.indexOf('\n};\n', catStart);
        if (catStart < 0 || catEnd < 0) throw new Error('Could not locate DISCOVERY_NOTEBOOK_CATALOG in js/main.js');
        const catalogObj = new Function(`${mainSrc.slice(catStart, catEnd + 3)}; return DISCOVERY_NOTEBOOK_CATALOG;`)();
        const extractWithCatalog = (name) => {
          const idx = mainSrc.indexOf(`  ${name}(`);
          if (idx < 0) throw new Error(`Could not locate ${name} in js/main.js`);
          let depth = 0, opened = false, end = idx;
          for (let i = idx; i < mainSrc.length; i++) {
            if (mainSrc[i] === '{') { depth++; opened = true; }
            else if (mainSrc[i] === '}') { depth--; if (opened && depth === 0) { end = i + 1; break; } }
          }
          return new Function('DISCOVERY_NOTEBOOK_CATALOG', `return (function ${mainSrc.slice(idx, end).trim()});`)(catalogObj);
        };
        const isVerifiedFn = extractWithCatalog('isChapter1InvestigationVerified');
        const cardMetaFn = extractWithCatalog('_getNotebookCardMeta');

        const makeFullStub = () => {
          const st = makeDummySession();
          st.activeRelays = new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']);
          st.hasDiscovery = function (id) { return this.discoveries.has(id); };
          st.isChapter1InvestigationVerified = function () { return isVerifiedFn.call(this); };
          st._getNotebookCardMeta = function (id) { return cardMetaFn.call(this, id); };
          st._buildDynamicStationDoc = function (id) { return dynDocFn.call(this, id); };
          st._refreshDynamicSavedDocs = function () { return refreshDynFn.call(this); };
          st._saveInvestigationState = function () { return saveFn.call(this); };
          st.recordDiscovery = function (id) { return recDiscFn.call(this, id); };
          return st;
        };

        // Matrix 1: Intervention-only -> Intervention+A27B+B6 WITHOUT 219 -> Reload -> Add 219 (Fully Verified):
        memStore.clear();
        const m1 = makeFullStub();
        m1.recordDiscovery('chronograph_319_hypothesis_tested');
        m1.inspectState = { active: false };
        const toastIntervOnly = f1Harbor.action(sound, m1);
        let docM1 = null;
        m1.inspectState = { active: true };
        m1.openLetterModal = (d) => { docM1 = d; m1.savedDocs.set(d.id, d); m1._saveInvestigationState(); };
        f1Harbor.action(sound, m1);
        const nbIntervOnly = m1._getNotebookCardMeta('chapter1_custody_complete');
        if (
          /CHAPTER I VERIFIED/.test(toastIntervOnly) ||
          /Investigation Verified/.test(docM1.subject) ||
          /Verified/i.test(nbIntervOnly.title) ||
          m1.isChapter1InvestigationVerified()
        ) {
          throw new Error(`Intervention-only state prematurely declared investigation verified: toast=${toastIntervOnly}, subj=${docM1.subject}, nb=${nbIntervOnly.title}`);
        }

        // Now add A27B + B6 WITHOUT Suite 219 (Codex exact probe!):
        m1.recordDiscovery('a27b_polishing_docket');
        m1.recordDiscovery('b6_hyperfine_lag_plate');
        m1.inspectState = { active: false };
        const toastNo219 = f1Harbor.action(sound, m1);
        m1.inspectState = { active: true };
        f1Harbor.action(sound, m1);
        const nbNo219 = m1._getNotebookCardMeta('chapter1_custody_complete');
        if (
          /CHAPTER I VERIFIED/.test(toastNo219) ||
          !/Suite 219 Meridian Ocular/.test(toastNo219) ||
          /Investigation Verified/.test(docM1.subject) ||
          !/PARTIALLY TRACED/.test(docM1.body[1]) ||
          !(docM1.followLeads || []).some((l) => l.id === 'suite_219') ||
          /Verified/i.test(nbNo219.title)
        ) {
          throw new Error(`D5+A27B+B6 without 219 failed ending consistency check: toast=${toastNo219} | subj=${docM1.subject} | leads=${JSON.stringify(docM1.followLeads)} | nb=${nbNo219.title}`);
        }

        // Reload without 219 — must stay Open Threads Remain:
        const m1Reload = makeFullStub();
        loadFn.call(m1Reload);
        const relDocNo219 = m1Reload.savedDocs.get('foyer_176_east_forecourt_berth_card');
        if (!relDocNo219 || /Investigation Verified/.test(relDocNo219.subject) || m1Reload.isChapter1InvestigationVerified()) {
          throw new Error(`Reloaded D5+A27B+B6 (no 219) falsely marked verified: ${JSON.stringify(relDocNo219?.subject)}`);
        }

        // Now witness Suite 219 -> reload -> all three surfaces (inspect toast, saved berth record, notebook card) must agree on VERIFIED with 0 leads:
        m1Reload.recordDiscovery('orb_219_aperture_witnessed');
        const m1Final = makeFullStub();
        loadFn.call(m1Final);
        m1Final.inspectState = { active: false };
        const toastFull = f1Harbor.action(sound, m1Final);
        const relDocFull = m1Final.savedDocs.get('foyer_176_east_forecourt_berth_card');
        const nbFull = m1Final._getNotebookCardMeta('chapter1_custody_complete');
        if (
          !/CHAPTER I VERIFIED/.test(toastFull) ||
          !/Investigation Verified/.test(relDocFull?.subject || '') ||
          (relDocFull?.followLeads || []).length !== 0 ||
          !/Investigation Verified/.test(nbFull?.title || '')
        ) {
          throw new Error(`Fully reconciled state failed agreement across toast/record/notebook: toast=${toastFull} | subj=${relDocFull?.subject} | nb=${nbFull?.title}`);
        }

        // Matrix 2: Inspect Suite 219 BEFORE B6 -> check [J] card & Re-Read Record -> Reload -> check both -> Obtain B6 -> check both upgrade!
        memStore.clear();
        const m2 = makeFullStub();
        const orb219Item = fl2Obj?.interactables?.find((it) => /Sightline Ocular/i.test(it.label || ''));
        if (!orb219Item) throw new Error('Missing Suite 219 Sightline Ocular interactable on Floor 2');
        m2.inspectState = { active: true };
        m2.openLetterModal = (d) => { m2.savedDocs.set(d.id, d); m2._saveInvestigationState(); };
        orb219Item.action(sound, m2);

        const card219Pre = m2._getNotebookCardMeta('orb_219_aperture_witnessed');
        const doc219Pre = m2.savedDocs.get('orb_219_standing_wave_sightline_record');
        if (
          /18m 47s|03:27:13|Resolved both/i.test(`${card219Pre.title} ${card219Pre.summary}`) ||
          !/Porter B6/i.test(card219Pre.summary) ||
          /18m 47s|03:27:13/.test(`${doc219Pre.subject} ${doc219Pre.body.join(' ')}`)
        ) {
          throw new Error(`Pre-B6 Suite 219 notebook card or document leaked B6 delay: card=${JSON.stringify(card219Pre)} | doc=${doc219Pre.subject}`);
        }

        // Reload before B6:
        const m2Reload = makeFullStub();
        loadFn.call(m2Reload);
        const card219Rel = m2Reload._getNotebookCardMeta('orb_219_aperture_witnessed');
        const doc219Rel = m2Reload.savedDocs.get('orb_219_standing_wave_sightline_record');
        if (
          /18m 47s|03:27:13|Resolved both/i.test(`${card219Rel.title} ${card219Rel.summary}`) ||
          /18m 47s|03:27:13/.test(`${doc219Rel.subject} ${doc219Rel.body.join(' ')}`)
        ) {
          throw new Error(`Reloaded pre-B6 Suite 219 card or document leaked B6 delay: card=${JSON.stringify(card219Rel)}`);
        }

        // Obtain B6 evidence -> both card and Re-Read Record must upgrade together!
        m2Reload.recordDiscovery('b6_hyperfine_lag_plate');
        const card219Post = m2Reload._getNotebookCardMeta('orb_219_aperture_witnessed');
        const doc219Post = m2Reload.savedDocs.get('orb_219_standing_wave_sightline_record');
        if (
          !/18m 47s/.test(card219Post.summary) ||
          !/03:27:13/.test(card219Post.summary) ||
          !/18m 47s/.test(doc219Post.subject) ||
          !/03:27:13/.test(doc219Post.body.join(' '))
        ) {
          throw new Error(`Post-B6 Suite 219 card or document failed to upgrade with B6 measurement: card=${JSON.stringify(card219Post)} | doc=${doc219Post.subject}`);
        }

        // ?v=178 Witness-Boundary (219 3D reticle, B33 engraved plate, A55A Pc-07 log, 208D pre-A27B B33 dialogue),
        // Non-Spoiling Progressive [G] Directory, & Live Follow-Lead Completion Status:
        if (/STANDING-WAVE ECHO · 03:46|COLLAR T0 = 04:00:02/.test(spSrc)) {
          throw new Error('Suite 219 1914 3D reticle texture still contained anachronistic −18m 47s / 04:00:02 HUD text!');
        }
        if (/Junior Tech Mestrovic fitted his rubber buffing clamp/.test(spSrc) || /four seconds after Mestrovic clamped A4/.test(aqSrc)) {
          throw new Error('B33 1968 coincidence plate or A55A Pc-07 mailbox log still omnisciently named Mestrovic before A27B inspection!');
        }
        for (let t = 0; t < 16; t++) {
          const line = millerTalk.action({ playClockTick() {} }, gMillerPartial);
          if (/Mestrovic/i.test(line)) {
            throw new Error(`Miller credited Mestrovic when only B33 (not A27B) was discovered: ${line}`);
          }
        }

        const hlStart = mainSrc.indexOf('const STATION_HIGHLIGHTS = [');
        const hlEnd = mainSrc.indexOf('\n];\n', hlStart);
        if (hlStart < 0 || hlEnd < 0) throw new Error('Could not locate STATION_HIGHLIGHTS in js/main.js');
        const highlightsArr = new Function(`${mainSrc.slice(hlStart, hlEnd + 3)}; return STATION_HIGHLIGHTS;`)();
        const dirViewFn = extractMethod('_getDirectoryHighlightView');
        const leadResFn = extractMethod('_isFollowLeadResolved');

        const freshDirGame = makeFullStub();
        freshDirGame.activeRelays.clear();
        freshDirGame._visitedRooms.clear();
        for (const h of highlightsArr) {
          const v = dirViewFn.call(freshDirGame, h);
          const combined = `${v.title} ${v.desc}`;
          if (/4–1|Dissenting|03:30|BH 145C, PH 132/i.test(combined) || v.statusPill) {
            throw new Error(`Fresh [G] Directory card "${h.id}" leaked pre-discovery spoilers or stale pill: ${JSON.stringify(v)}`);
          }
        }

        freshDirGame.recordDiscovery('chronograph_319_hypothesis_tested');
        freshDirGame.recordDiscovery('b6_hyperfine_lag_plate');
        const h319 = highlightsArr.find((x) => x.id === 'chronograph_319');
        const hB6 = highlightsArr.find((x) => x.id === 'stern_b6');
        if (
          dirViewFn.call(freshDirGame, h319).statusPill !== '✓ Gate Verified' ||
          dirViewFn.call(freshDirGame, hB6).statusPill !== '✓ Delay Logged' ||
          !leadResFn.call(freshDirGame, { id: 'chronograph_319' }) ||
          !leadResFn.call(freshDirGame, { id: 'stern_b6' }) ||
          leadResFn.call(freshDirGame, { id: 'suite_219' })
        ) {
          throw new Error('Directory status pills or _isFollowLeadResolved failed to track verified vs. open leads accurately!');
        }

        // ?v=179 Codex 16:37 EST Validation — Compare otherwise identical completed investigations using
        // (1) Room A27B, (2) Sato's BH 254 slip, or (3) 319H Quorum record across all 4 surfaces before & after reload:
        const rlStart = mainSrc.indexOf('const HARMONIC_RELAY_LEADS = [');
        const rlEnd = mainSrc.indexOf('\n];\n', rlStart);
        if (rlStart < 0 || rlEnd < 0) throw new Error('Could not locate HARMONIC_RELAY_LEADS in js/main.js');
        const relayLeadsArr = new Function(`${mainSrc.slice(rlStart, rlEnd + 3)}; return HARMONIC_RELAY_LEADS;`)();
        const nbIdx = mainSrc.indexOf('  _renderNotebookCards(');
        if (nbIdx < 0) throw new Error('Could not locate _renderNotebookCards in js/main.js');
        let nbDepth = 0, nbOpened = false, nbEnd = nbIdx;
        for (let i = nbIdx; i < mainSrc.length; i++) {
          if (mainSrc[i] === '{') { nbDepth++; nbOpened = true; }
          else if (mainSrc[i] === '}') { nbDepth--; if (nbOpened && nbDepth === 0) { nbEnd = i + 1; break; } }
        }
        const renderNbFn = new Function(
          'DISCOVERY_NOTEBOOK_CATALOG',
          'HARMONIC_RELAY_LEADS',
          `return (function ${mainSrc.slice(nbIdx, nbEnd).trim()});`
        )(catalogObj, relayLeadsArr);

        const renderThreadIIFor = (stub) => {
          const makeDomNode = (tag = 'div') => ({
            tag,
            className: '',
            textContent: '',
            innerHTML: '',
            type: '',
            childNodes: [],
            classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
            addEventListener() {},
            appendChild(c) { this.childNodes.push(c); return c; },
            append(...cs) { this.childNodes.push(...cs); },
          });
          const box = makeDomNode('div');
          const prevGetById = globalThis.document.getElementById;
          const prevCreateEl = globalThis.document.createElement;
          globalThis.document.getElementById = (id) => (id === 'guide-notebook' ? box : null);
          globalThis.document.createElement = (tag) => makeDomNode(tag);
          try {
            renderNbFn.call(stub);
          } finally {
            globalThis.document.getElementById = prevGetById;
            globalThis.document.createElement = prevCreateEl;
          }
          const summaryHtml = box.childNodes[0]?.innerHTML || '';
          const m = summaryHtml.match(/THREAD II[\s\S]*?<div class="notebook-thread-text">([\s\S]*?)<\/div>/);
          if (!m) throw new Error(`Could not extract Thread II from rendered notebook HTML: ${summaryHtml}`);
          return m[1].trim();
        };

        const satoInteractable = props.builtFloors.get('2')?.interactables.find((it) => it.is254SatoStepStool);
        const millerTalkCheck = props.builtFloors.get('2')?.interactables.find((it) => it.label === 'Talk to John Miller');
        for (const route of [
          { name: 'A27B', setup: (st) => st.recordDiscovery('a27b_polishing_docket'), expectVerified: true, expectDirect: true },
          { name: 'Quorum319H', setup: (st) => st.recordDiscovery('quorum_319h_ballot_plate'), expectVerified: true, expectDirect: false },
          {
            name: 'Quorum319H_Plus_BH254Slip',
            setup: (st) => {
              st.recordDiscovery('quorum_319h_ballot_plate');
              st.inspectState = { active: false };
              satoInteractable.action(sound, st);
              st.inspectState = { active: true };
              satoInteractable.action(sound, st);
            },
            expectVerified: true,
            expectDirect: true,
          },
          {
            name: 'BH254_SlipRead_Alone',
            setup: (st) => {
              st.inspectState = { active: false };
              satoInteractable.action(sound, st);
              st.inspectState = { active: true };
              satoInteractable.action(sound, st);
            },
            expectVerified: false,
            expectSatoSlipOnly: true,
          },
          {
            name: 'BH254_StoolInspect_Only',
            setup: (st) => {
              st.inspectState = { active: true };
              // First zoom-in records bh254_sato_clamp_stool WITHOUT opening satoSlip:
              const prevActive = st.inspectState.active;
              st.inspectState.active = true;
              // Simulate entering zoom from walking (!alreadyZoomed):
              const walkInspect = { active: false };
              // Note: in main.js, inspectState.active is false BEFORE action() runs on [E], or wait:
              // let's check stoolItem.action: `const alreadyZoomed = Boolean(game?.inspectState?.active);`
              // Wait: in verify_3d.mjs:2123, `inspectState: { active: false }` triggers observation-first when `game?.inspectState && !alreadyZoomed`!
              st.inspectState = walkInspect;
              satoInteractable.action(sound, st);
              st.inspectState = { active: prevActive };
            },
            expectVerified: false,
            expectUnreadStoolOnly: true,
          },
        ]) {
          memStore.clear();
          const stPre = makeFullStub();
          stPre.openLetterModal = (d) => { stPre.savedDocs.set(d.id, d); stPre._saveInvestigationState(); };
          stPre.recordDiscovery('chronograph_319_hypothesis_tested');
          stPre.recordDiscovery('b6_hyperfine_lag_plate');
          stPre.recordDiscovery('orb_219_aperture_witnessed');
          route.setup(stPre);

          stPre.inspectState = { active: false };
          const toastPre = f1Harbor.action(sound, stPre);
          stPre.inspectState = { active: true };
          let berthPre = null;
          stPre.openLetterModal = (d) => { berthPre = d; stPre.savedDocs.set(d.id, d); stPre._saveInvestigationState(); };
          f1Harbor.action(sound, stPre);
          const cardPre = stPre._getNotebookCardMeta('chapter1_custody_complete');
          const thread2Pre = renderThreadIIFor(stPre);

          // Simulate reload and re-check all 4 surfaces:
          const stPost = makeFullStub();
          loadFn.call(stPost);
          stPost.inspectState = { active: false };
          const toastPost = f1Harbor.action(sound, stPost);
          const berthPost = stPost.savedDocs.get('foyer_176_east_forecourt_berth_card');
          const cardPost = stPost._getNotebookCardMeta('chapter1_custody_complete');
          const thread2Post = renderThreadIIFor(stPost);

          for (const [phase, stCur, toast, berth, chCard, th2] of [
            ['pre-reload', stPre, toastPre, berthPre, cardPre, thread2Pre],
            ['post-reload', stPost, toastPost, berthPost, cardPost, thread2Post],
          ]) {
            const allFourTexts = `${toast}\n${berth.body[0]}\n${chCard.summary}\n${th2}`;
            if (route.expectVerified) {
              if (
                !/CHAPTER I VERIFIED/.test(toast) ||
                !/Investigation Verified/.test(berth?.subject || '') ||
                (berth?.followLeads || []).length !== 0 ||
                chCard?.badge !== 'CHAPTER I VERIFIED' ||
                /Still uninspected/i.test(th2)
              ) {
                throw new Error(`Route ${route.name} (${phase}) failed completion/Thread-II agreement: toast=${toast} | subj=${berth?.subject} | card=${chCard?.badge} | th2=${th2}`);
              }
              if (route.expectDirect) {
                if (!/Mestrovic|Sato/.test(berth.body[0]) || !/Mestrovic|Sato/.test(th2)) {
                  throw new Error(`Direct maintenance route ${route.name} (${phase}) missed confirmed clamp attribution: berth=${berth.body[0]} | th2=${th2}`);
                }
              } else {
                if (/Mestrovic|Sato|rouge/i.test(allFourTexts) || !/inferred|supporting Miller/i.test(berth.body[0]) || !/inferred/.test(chCard.summary) || !/supporting Miller/.test(th2)) {
                  throw new Error(`Quorum-only route (${phase}) leaked unobtained maintenance names or missed inference bound: ${allFourTexts}`);
                }
              }
            } else {
              // Green harbor must still light, while Chapter I remains honestly open on A4's 03:30 first-drop timestamp!
              if (
                !/GREEN HARBOR LOCK · OPEN THREADS REMAIN/.test(toast) ||
                /CHAPTER I VERIFIED/.test(toast) ||
                chCard?.badge !== 'HARBOR LOCK GREEN' ||
                !/Still uninspected/i.test(th2) ||
                (berth?.followLeads || []).length === 0
              ) {
                throw new Error(`Unverified route ${route.name} (${phase}) falsely declared CHAPTER I VERIFIED or lost green harbor: toast=${toast} | card=${chCard?.badge} | th2=${th2}`);
              }
              if (route.expectUnreadStoolOnly) {
                if (stCur.hasDiscovery('bh254_sato_slip_read') || stCur.savedDocs.has('bh254_sato_east_stair_slip') || /Sato’s BH 254 slip|bolts down East Stair/i.test(allFourTexts)) {
                  throw new Error(`Stool-only route (${phase}) cited unread Sato slip: ${allFourTexts}`);
                }
                for (let mi = 0; mi < 12; mi++) {
                  const mLine = millerTalkCheck.action(sound, stCur);
                  if (/bolts down East Stair|Sato’s oak library step-stool/i.test(String(mLine))) {
                    throw new Error(`Miller recounted unread Sato slip on stool-only route (${phase}): ${mLine}`);
                  }
                }
              } else if (route.expectSatoSlipOnly) {
                if (!stCur.hasDiscovery('bh254_sato_slip_read') || !/Sato’s BH 254 slip/.test(berth.body[0])) {
                  throw new Error(`Sato-slip-only route (${phase}) failed to credit read BH 254 slip: ${berth.body[0]}`);
                }
              }
            }
          }
        }

        // ?v=180 Foyer 176 Portico Directory Card, Context-Earned Notebook Next-Lead Pins, & Reload Pin/Room Persistence:
        const h176 = highlightsArr.find((x) => x.id === 'foyer_176');
        if (!h176 || !checkWalkableSegment('1', h176.jumpX, h176.jumpZ, h176.jumpX, h176.jumpZ, 0.25).ok) {
          throw new Error('Missing or blocked foyer_176 highlight jump point in STATION_HIGHLIGHTS!');
        }
        memStore.clear();
        const sPin1 = makeFullStub();
        sPin1.activeRelays.clear();
        sPin1._visitedRooms.clear();
        sPin1.pinnedHighlight = null;
        if (dirViewFn.call(sPin1, h176).statusPill !== '') {
          throw new Error('Expected empty statusPill on fresh foyer_176 directory card!');
        }
        // Blank 0-clue notebook summaryCard must have 0 action button bars:
        {
          const makeDom = (tag = 'div') => ({
            tag, className: '', textContent: '', innerHTML: '', type: '', childNodes: [],
            classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
            addEventListener() {}, appendChild(c) { this.childNodes.push(c); return c; }, append(...cs) { this.childNodes.push(...cs); },
          });
          const blankBox = makeDom('div');
          const prevGet = globalThis.document.getElementById;
          const prevCreate = globalThis.document.createElement;
          globalThis.document.getElementById = (id) => (id === 'guide-notebook' ? blankBox : null);
          globalThis.document.createElement = (tag) => makeDom(tag);
          try {
            renderNbFn.call(sPin1);
          } finally {
            globalThis.document.getElementById = prevGet;
            globalThis.document.createElement = prevCreate;
          }
          if ((blankBox.childNodes[0]?.childNodes || []).length !== 0) {
            throw new Error('Blank 0-clue Evidence Notebook leaked lead/relay buttons before any clue was discovered!');
          }
        }
        // Now log 161D clue, visit 2:208D, pin stern_b6, and verify persistence across reload + clean reset:
        sPin1._visitedRooms.add('2:208D');
        sPin1.pinnedHighlight = { id: 'stern_b6', floor: 'B', room: 'B6', shortTitle: 'Porter B6 Clock Tap', badge: 'LV B · RM B6', pinX: -114.60, pinZ: 10.42 };
        sPin1.recordDiscovery('wakeup_161d_discrepancy');
        const sPin2 = makeFullStub();
        sPin2.activeRelays.clear();
        sPin2._visitedRooms.clear();
        sPin2.pinnedHighlight = null;
        loadFn.call(sPin2);
        if (sPin2.pinnedHighlight?.id !== 'stern_b6' || !sPin2._visitedRooms.has('2:208D')) {
          throw new Error(`Reload failed to restore pinnedHighlight or _visitedRooms: pin=${JSON.stringify(sPin2.pinnedHighlight)}, rooms=${[...sPin2._visitedRooms]}`);
        }
        await resetFn.call(sPin2);
        if (sPin2.pinnedHighlight !== null || sPin2._visitedRooms.size !== 0) {
          throw new Error('resetAllProgress() failed to clear pinnedHighlight or _visitedRooms!');
        }

        // ?v=185 Codex 19:06 EST Runtime Checks (Suite 319 3-tier witness agreement, Map Pin Canvas Probe, B48 Checkmark, & v182->v185 BH 259 Save Upgrade):
        for (const tier of [
          { name: 'no_history', disc: [], forbidRe: /clamping A4|Pen 3 \(A4\)|03:31|Brashear-rouge/i, requireCardRe: /leaving open which pen fell first/i, requireNbRe: /Which fork fell first at 03:30 remains open/i },
          { name: 'quorum_319h_only', disc: ['quorum_319h_ballot_plate'], forbidRe: /Brashear-rouge|tine-buffing clamps/i, requireCardRe: /inferred/i, requireNbRe: /319H’s torn strip/i },
          { name: 'direct_maint_a27b', disc: ['a27b_polishing_docket'], forbidRe: /leaving open which pen fell first/i, requireCardRe: /routine Brashear-rouge tine-buffing clamps/i, requireNbRe: /tine-buffing clamps/i },
        ]) {
          memStore.clear();
          const sTier = makeFullStub();
          sTier.recordDiscovery('chronograph_319_hypothesis_tested');
          for (const dId of tier.disc) sTier.recordDiscovery(dId);
          const doc319Init = sTier._buildDynamicStationDoc('chronograph_319_l4_reply_ledger');
          sTier.savedDocs.set(doc319Init.id, doc319Init);
          sTier._saveInvestigationState();

          const sTierRel = makeFullStub();
          loadFn.call(sTierRel);
          for (const [ph, stObj] of [['pre-reload', sTier], ['post-reload', sTierRel]]) {
            const cBody = (stObj.savedDocs.get('chronograph_319_l4_reply_ledger')?.body || []).join(' ');
            const nbCard = stObj._getNotebookCardMeta('chronograph_319_hypothesis_tested')?.summary || '';
            const th2 = renderThreadIIFor(stObj);
            if (
              tier.forbidRe.test(cBody) ||
              tier.forbidRe.test(nbCard) ||
              !tier.requireCardRe.test(cBody) ||
              !tier.requireNbRe.test(nbCard)
            ) {
              throw new Error(`?v=185 Suite 319 tier '${tier.name}' (${ph}) failed card/notebook witness agreement:\ncard=${cBody}\nnb=${nbCard}\nth2=${th2}`);
            }
          }
        }

        // Map Pin Canvas Probe + B48 Checkmark Trust:
        {
          const b48Stub = makeFullStub();
          b48Stub.recordDiscovery('b48_clinometer_equalized'); // whistle only!
          if (leadResFn.call(b48Stub, { id: 'lead_b48_blueprint' })) {
            throw new Error('lead_b48_blueprint turned ✓ after using B48 whistle before inspecting the blueprint!');
          }
          b48Stub.recordDiscovery('b48_hornbostel_blueprint');
          if (!leadResFn.call(b48Stub, { id: 'lead_b48_blueprint' })) {
            throw new Error('lead_b48_blueprint failed to resolve after inspecting b48_hornbostel_blueprint!');
          }

          const drawIdx = mainSrc.indexOf('  _drawFloorCanvas(');
          if (drawIdx < 0) throw new Error('Could not locate _drawFloorCanvas in js/main.js');
          let dDepth = 0, dOpen = false, dEnd = drawIdx;
          for (let i = drawIdx; i < mainSrc.length; i++) {
            if (mainSrc[i] === '{') { dDepth++; dOpen = true; }
            else if (mainSrc[i] === '}') { dDepth--; if (dOpen && dDepth === 0) { dEnd = i + 1; break; } }
          }
          const drawFloorFn = new Function(
            'STATION_HIGHLIGHTS',
            `return (function ${mainSrc.slice(drawIdx, dEnd).trim()});`
          )(highlightsArr);

          const countGoldPinMarkers = (mapStub, floorId, showFull) => {
            let goldDiamonds = 0;
            const probeCanv = {
              width: showFull ? 900 : 200,
              height: showFull ? 540 : 200,
              getContext() {
                const st = { fillStyle: '', strokeStyle: '', lineWidth: 1, font: '12px sans-serif' };
                return new Proxy(st, {
                  set(t, p, v) { t[p] = v; return true; },
                  get(t, k) {
                    if (k === 'fillRect') {
                      return (rx, ry, rw, rh) => {
                        if (String(t.fillStyle).toLowerCase() === '#ffe066' && rw > 3 && rw < 25) goldDiamonds++;
                      };
                    }
                    return () => {};
                  },
                });
              },
            };
            drawFloorFn.call(mapStub, probeCanv, floorId, showFull);
            return goldDiamonds;
          };

          for (const pinLead of [
            { id: 'lead_b48_blueprint', floor: 'B.5', room: 'B48', shortTitle: 'Mezzanine B48 Chord Blueprint', badge: 'LV B.5 · RM B48', pinX: -98.18, pinZ: -17.20 },
            { id: 'lead_434_refractor', floor: '4', room: '434', shortTitle: 'Attic 434 Brashear Refractor', badge: 'FL 4 · RM 434', pinX: -1.20, pinZ: 3.44 },
            { id: 'w3vc_446h', floor: '4', room: '446H', shortTitle: 'W3VC 04:00 Tape', badge: 'FL 4 · RM 446H', pinX: 91.67, pinZ: 4.10 },
          ]) {
            memStore.clear();
            const mapPre = makeFullStub();
            mapPre.world = world;
            mapPre.activeFloorId = '1';
            mapPre.pos = { x: 147, z: -17 };
            mapPre.yaw = 0;
            mapPre.pinnedHighlight = pinLead;
            mapPre._saveInvestigationState();

            if (countGoldPinMarkers(mapPre, pinLead.floor, true) !== 1 || countGoldPinMarkers(mapPre, pinLead.floor, false) !== 1) {
              throw new Error(`Expected 1 gold marker on full map & minimap for pinned lead ${pinLead.id} on Floor ${pinLead.floor}`);
            }

            const mapPost = makeFullStub();
            mapPost.world = world;
            mapPost.activeFloorId = pinLead.floor;
            mapPost.pos = { x: 0, z: 0 };
            mapPost.yaw = 0;
            mapPost.pinnedHighlight = null;
            loadFn.call(mapPost);
            if (countGoldPinMarkers(mapPost, pinLead.floor, true) !== 1 || countGoldPinMarkers(mapPost, pinLead.floor, false) !== 1) {
              throw new Error(`Reloaded session lost gold map marker for pinned lead ${pinLead.id} on Floor ${pinLead.floor}`);
            }

            mapPost.pinnedHighlight = null;
            if (countGoldPinMarkers(mapPost, pinLead.floor, true) !== 0 || countGoldPinMarkers(mapPost, pinLead.floor, false) !== 0) {
              throw new Error(`Cleared pin still left gold map marker on Floor ${pinLead.floor} for ${pinLead.id}`);
            }
          }
        }

        // Legacy Save Upgrade Test (v182 BH 259 save -> v185 canonical refresh preserving discoveries & pins):
        {
          memStore.clear();
          const legacyPin = { id: 'lead_434_refractor', floor: '4', room: '434', shortTitle: 'Attic 434 Brashear Refractor', badge: 'FL 4 · RM 434', pinX: -1.20, pinZ: 3.44 };
          memStore.set('bp_investigation_v1', JSON.stringify({
            v: 1,
            relays: ['relay_phil', 'relay_stat'],
            journals: ['grad_lounge'],
            letters: [],
            discoveries: ['bh259_whipple_periscope_observed'],
            visitedRooms: ['2:259'],
            pinnedHighlight: legacyPin,
          }));
          memStore.set('bp_investigation_docs_v1', JSON.stringify([
            {
              id: 'bh259_whipple_bolide_ledger',
              from: 'Dr. L. K. Whipple-IV',
              subject: 'OLD V182 BOLIDE LOG',
              body: ['1. YESTERDAY’S BH 161F MICROMETEOROID (ORBIT 41,194): 1.84 kg iron-nickel chondrule sealed in 0.18 s.'],
            },
          ]));
          const upgraded = makeFullStub();
          upgraded.activeRelays.clear();
          upgraded.discoveries.clear();
          upgraded.savedDocs.clear();
          upgraded.pinnedHighlight = null;
          loadFn.call(upgraded);

          const upSummary = upgraded._getNotebookCardMeta('bh259_whipple_periscope_observed')?.summary || '';
          const upReopened = (upgraded.savedDocs.get('bh259_whipple_bolide_ledger')?.body || []).join(' ');
          let inRoomDoc = null;
          const peri259Check = (props.builtFloors.get('2')?.interactables || []).find((it) => it.is259WhipplePeriscope);
          peri259Check?.action(sound, {
            activeRelays: new Set(),
            inspectState: { active: true },
            hasDiscovery: () => true,
            recordDiscovery: () => false,
            openLetterModal: (d) => { inRoomDoc = d; },
          });
          const inRoomTxt = (inRoomDoc?.body || []).join(' ');
          if (
            /41,194|1\.84 kg|0\.18 s/i.test(upReopened) ||
            !/Orbit 41,207/.test(upSummary) ||
            !/410 kg/.test(upSummary) ||
            !/0\.4 s/.test(upSummary) ||
            upReopened !== inRoomTxt ||
            !upgraded.discoveries.has('bh259_whipple_periscope_observed') ||
            upgraded.pinnedHighlight?.id !== 'lead_434_refractor'
          ) {
            throw new Error(`Legacy v182 BH 259 save failed to upgrade Re-Read Record cleanly or lost discoveries/pin: summary=${upSummary} | reopened=${upReopened}`);
          }
        }

        // ?v=186 Checks:
        // (A) Real Emitted Broadcast Payloads Across All Solved Instruments Through Fresh Recipient fx_update & fx_sync + All 18 Static Blocks:
        {
          if (capturedRealWorldEffects.length < 16) {
            throw new Error(`Expected >= 16 captured real triggerWorldEffect payloads during instrument verification, got ${capturedRealWorldEffects.length}`);
          }
          const answerLeakRe =
            /580\s*Hz|\(5,\s*2\)|150\s*ms|9\.0\s*PSI|135203|Mp-13|Cadmium-Red|Fr\s*=\s*6\.0|100\s*ms|380\s*ft|18-pt|Goudy|5\.0\s*dm|34\s*cm|\*2\.85|39K|85Rb|87Rb|\$\{iso\.sym\}/i;
          for (const srcTxt of [mainSrc, spSrc, aqSrc]) {
            for (const m of srcTxt.matchAll(/triggerWorldEffect(?:\?\.)?\(\s*['"]([^'"]+)['"]\s*,\s*\{([\s\S]*?)\}\s*\)/g)) {
              if (answerLeakRe.test(m[2])) {
                throw new Error(`R12-1 static triggerWorldEffect payload answer leak on ${m[1]}: ${m[2]}`);
              }
            }
          }
          for (const { id, opts } of capturedRealWorldEffects) {
            const liveRecipient = new StationCollabStore();
            let rxToast = '';
            liveRecipient.onEffectChange((fx, fromSelf) => {
              if (!fromSelf && fx?.toast) rxToast = fx.toast;
            });
            liveRecipient._handleServerMessage({
              t: 'fx_update',
              from: 42,
              fx: { id, ...opts, durMs: 360000, remainMs: 360000 },
            });
            const rxFx = liveRecipient.getWorldEffect(id);
            const liveCombined = `${rxToast} | ${rxFx?.label || ''}`;
            if (answerLeakRe.test(liveCombined)) {
              throw new Error(`R12-1 fx_update broadcast answer leak on ${id}: ${liveCombined}`);
            }

            const lateJoinRecipient = new StationCollabStore();
            lateJoinRecipient._handleServerMessage({
              t: 'fx_sync',
              effects: [{ id, ...opts, durMs: 360000, remainMs: 240000 }],
            });
            const syncFx = lateJoinRecipient.getWorldEffect(id);
            if (!syncFx?.active || answerLeakRe.test(String(syncFx.label || ''))) {
              throw new Error(`R12-1 late-join fx_sync plaque answer leak on ${id}: ${syncFx?.label}`);
            }
          }
        }

        // (B) Sub-Portico A60G Personal Certified Transcript Retention Across Animation Ticks, Two Travelers, Reload, & Reset:
        {
          let lastA60GTexts = [];
          const origFillText = globalThis.document.createElement;
          // Hook canvas fillText draws for A60G's 544x368 slate:
          const trackedTexts = [];
          const origCE = globalThis.document.createElement;
          const faPropsA60 = props.builtFloors.get('A');
          const a60Item = faPropsA60?.interactables.find((it) => it.isA60GMailBench);
          if (!a60Item) throw new Error('Missing A60G mail bench for ?v=186 transcript retention test');

          // Rebuild Floor A in an isolated prop system with canvas text capture to inspect exact slate redraws on animator ticks:
          const probeProps = new SteampunkPropSystem(world, building, dummyTex, collab);
          globalThis.document.createElement = function (...args) {
            const cv = origCE.apply(this, args);
            const origGC = cv.getContext.bind(cv);
            cv.getContext = function (...gArgs) {
              const ctx = origGC(...gArgs);
              if (cv.width === 544 && cv.height === 368) {
                return new Proxy(ctx, {
                  get(t, k) {
                    if (k === 'fillRect') {
                      return (rx, ry, rw, rh) => {
                        if (rx === 0 && ry === 0 && rw >= 544 && rh >= 368) lastA60GTexts = [];
                        return t.fillRect(rx, ry, rw, rh);
                      };
                    }
                    if (k === 'fillText') {
                      return (txt, x, y, mw) => {
                        lastA60GTexts.push(String(txt));
                        return t.fillText(txt, x, y, mw);
                      };
                    }
                    const v = t[k];
                    return typeof v === 'function' ? v.bind(t) : v;
                  },
                });
              }
              return ctx;
            };
            return cv;
          };
          let pfAProbe;
          try {
            pfAProbe = probeProps.buildFloorProps('A');
          } finally {
            globalThis.document.createElement = origCE;
          }
          const probeMail = pfAProbe.interactables.find((it) => it.isA60GMailBench);
          for (const relaySet of [
            new Set(['relay_phil', 'relay_stat']),
            new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']),
          ]) {
            const travCertified = {
              activeRelays: relaySet,
              inspectState: { active: false },
              hasDiscovery: (id) => id === 'registrar_140f_charter_slip',
              recordDiscovery: () => false,
            };
            probeMail.action(sound, travCertified);
            if (!lastA60GTexts.includes('CERTIFIED TRANSCRIPT ON FILE')) {
              throw new Error(`A60G failed to draw CERTIFIED TRANSCRIPT ON FILE on inspection (${relaySet.size}/4 relays)`);
            }
            for (const fn of pfAProbe.animators) fn(2.5, 0.016);
            if (!lastA60GTexts.includes('CERTIFIED TRANSCRIPT ON FILE') || lastA60GTexts.includes('OPTIONAL — STAMP IN VAULT 140F')) {
              throw new Error(`A60G forgot CERTIFIED TRANSCRIPT ON FILE on subsequent animation tick (${relaySet.size}/4 relays): ${lastA60GTexts.join(' | ')}`);
            }
            const travUnstamped = {
              activeRelays: relaySet,
              inspectState: { active: false },
              hasDiscovery: () => false,
              recordDiscovery: () => false,
            };
            probeMail.action(sound, travUnstamped);
            for (const fn of pfAProbe.animators) fn(3.0, 0.016);
            if (!lastA60GTexts.includes('OPTIONAL — STAMP IN VAULT 140F')) {
              throw new Error('A60G failed to switch to OPTIONAL — STAMP IN VAULT 140F for unstamped traveler');
            }
            // Re-inspect as certified traveler, then test resetSessionState():
            probeMail.action(sound, travCertified);
            for (const fn of pfAProbe.animators) fn(3.5, 0.016);
            if (!lastA60GTexts.includes('CERTIFIED TRANSCRIPT ON FILE')) {
              throw new Error('A60G failed to retain certified transcript before reset');
            }
            probeProps.resetSessionState();
            for (const fn of pfAProbe.animators) fn(4.0, 0.016);
            if (!lastA60GTexts.includes('OPTIONAL — STAMP IN VAULT 140F')) {
              throw new Error('A60G failed to clear certified transcript after resetSessionState()');
            }
          }
        }

        // (C) Chronology Reconciliation (319H 03:44 live report -> 03:49:12 torn strip; 161D 03:39 alarm -> 03:41 muster awaiting 319H):
        {
          const qDoc = getCanonicalStationDoc('quorum_319h_evacuation_minutes');
          const wDoc = getCanonicalStationDoc('evacuation_warden_wakeup_161d');
          if (/laid the torn 03:25–03:49/i.test(qDoc.body.join(' ')) || !/tore the 03:25–03:49 strip off/i.test(qDoc.body[2])) {
            throw new Error('319H Quorum minutes still claim Scaife possessed the 03:49 torn strip at 03:44!');
          }
          if (/explosive tug-collar bolts are armed for 04:00:00/i.test(wDoc.body.join(' ')) || !/awaits Emergency Quorum authorization in 319H/i.test(wDoc.body[1])) {
            throw new Error('03:41 Directive 219-Omega still claims bolts were armed before 03:49 Quorum / 03:52 B50 arming!');
          }
        }

        // (D) Snagged Portico Form 140-G (“Tenure.”), Cosmotheoros Course-Reserve Slip & NeXTcube Hold #1698, Miller 208D Reference, & A60G Forwarding Label:
        {
          memStore.clear();
          const setChoiceFn = extractMethod('setMillerResidencyChoice');
          const gradTraveler = makeFullStub();
          gradTraveler.activeRelays.clear(); // 0/4 relays — newcomer walk!
          gradTraveler.millerResidencyChoice = 'unsigned';
          gradTraveler.setMillerResidencyChoice = function (c) { return setChoiceFn.call(this, c); };
          let openedModal = null;
          gradTraveler.openLetterModal = (d) => {
            openedModal = d;
            gradTraveler.savedDocs.set(d.id, d);
            gradTraveler._saveInvestigationState();
          };

          // 1. Amber Portico first press observes snagged canary corner; second press pulls Form 140-G (“Tenure.”)!
          gradTraveler.inspectState = { active: false };
          const port1 = f1Harbor.action(sound, gradTraveler);
          if (!/canary paper/i.test(port1) || openedModal !== null) {
            throw new Error(`Expected amber Portico first press to mention snagged canary paper without opening modal: ${port1}`);
          }
          gradTraveler.inspectState = { active: true };
          const port2 = f1Harbor.action(sound, gradTraveler);
          if (
            !gradTraveler.hasDiscovery('miller_grad_application_seen') ||
            openedModal?.id !== 'miller_portico_grad_application' ||
            !/Tenure\./.test(openedModal.body.join(' '))
          ) {
            throw new Error(`Expected amber Portico second press to pull Form 140-G with “Tenure.”: ${port2}`);
          }

          // 2. Huygens Cosmotheoros Course-Reserve Slip & NeXTcube Digital Librarian Hold #1698:
          let cosmoSlipItem = null;
          for (const fid of ALL_FLOORS) {
            const found = (props.builtFloors.get(fid)?.interactables || []).find((it) => it.isCosmotheorosReserveSlip);
            if (found) { cosmoSlipItem = found; break; }
          }
          if (!cosmoSlipItem) {
            throw new Error('Expected visibly separate Hunt Library Course-Reserve Slip beside Christiaan Huygens Cosmotheoros display!');
          }
          openedModal = null;
          cosmoSlipItem.action(sound, gradTraveler);
          if (
            !gradTraveler.hasDiscovery('cosmotheoros_miller_slip_seen') ||
            openedModal?.id !== 'cosmotheoros_hunt_reserve_slip' ||
            !/How long may a student keep it\?/.test(openedModal.body.join(' '))
          ) {
            throw new Error('Cosmotheoros Course-Reserve Slip failed to open expected Miller borrower query!');
          }

          const nextCubeItem = (props.builtFloors.get('1')?.interactables || []).find((it) => /NeXTcube Workstation/i.test(it.label || ''));
          if (!nextCubeItem) throw new Error('Expected at least one NeXTcube Workstation on Floor 1');
          let sawLibHold = false;
          for (let ni = 0; ni < 4; ni++) {
            const nMsg = nextCubeItem.action(sound, gradTraveler);
            if (/Circulation Hold #1698/.test(String(nMsg)) && /how long may a student keep it\?/i.test(String(nMsg))) {
              sawLibHold = true;
            }
          }
          if (!sawLibHold) {
            throw new Error('NeXTcube Digital Librarian failed to surface Circulation Hold #1698 for Cosmotheoros!');
          }

          // 3. Talk to John Miller in 208D at 0/4 relays -> responds to Cosmotheoros / Form 140-G, puts screwdriver down, and asks for reference:
          const millerReply = millerTalkCheck.action(sound, gradTraveler);
          if (!/Huygens wondered whether other worlds had inhabitants/i.test(String(millerReply)) || !/write me a reference/i.test(String(millerReply))) {
            throw new Error(`Expected Miller to respond to Cosmotheoros slip & reference request, got: ${millerReply}`);
          }
          // Recommend Miller via [2] button -> persists across reload, updates NeXTcube/Cosmotheoros slip, and adds forwarding label in A60G!
          const mControls = millerTalkCheck.minigame.getControls(gradTraveler);
          const recToast = mControls.buttons.find((b) => b.key === '2').onClick(sound, gradTraveler);
          if (!/classes begin Monday/i.test(String(recToast)) || gradTraveler.millerResidencyChoice !== 'recommend') {
            throw new Error(`Recommending Miller failed to update millerResidencyChoice: ${recToast}`);
          }

          const gradReloaded = makeFullStub();
          gradReloaded.millerResidencyChoice = 'unsigned';
          loadFn.call(gradReloaded);
          if (gradReloaded.millerResidencyChoice !== 'recommend') {
            throw new Error(`Reload failed to preserve millerResidencyChoice='recommend': ${gradReloaded.millerResidencyChoice}`);
          }
          const upCosmoBody = (gradReloaded.savedDocs.get('cosmotheoros_hunt_reserve_slip')?.body || []).join(' ');
          if (!/Prospective graduate referee: Resident Fellow, BH 161D/.test(upCosmoBody)) {
            throw new Error(`Cosmotheoros reserve slip failed to record prospective referee after Miller conversation: ${upCosmoBody}`);
          }
          const a60Bench = (props.builtFloors.get('A')?.interactables || []).find((it) => it.isA60GMailBench);
          gradReloaded.inspectState = { active: false };
          const a60Banner = a60Bench.action(sound, gradReloaded);
          gradReloaded.inspectState = { active: true };
          let a60Doc = null;
          gradReloaded.openLetterModal = (d) => { a60Doc = d; };
          a60Bench.action(sound, gradReloaded);
          if (!/Classes begin Monday/.test(String(a60Banner)) || !/Classes begin Monday/.test((a60Doc?.body || []).join(' '))) {
            throw new Error(`A60G failed to display Miller’s forwarding label after recommendation: banner=${a60Banner}`);
          }
        }

        // ?v=187 Checks:
        // (E) Miller-First Ask-Aloud Flow (no signing before he asks, [1] stays in close-up, no premature admission claim)
        //     + Deterministic Huygens Cosmotheoros Shelf in BH 140D Across Floor Load Orders:
        {
          const setChoiceFn = extractMethod('setMillerResidencyChoice');
          const millerFirst = makeFullStub();
          millerFirst.activeRelays.clear();
          millerFirst.millerResidencyChoice = 'unsigned';
          millerFirst.setMillerResidencyChoice = function (c) { return setChoiceFn.call(this, c); };
          let modalCalls = 0;
          millerFirst.openLetterModal = (d) => {
            modalCalls++;
            millerFirst.savedDocs.set(d.id, d);
          };

          const preAsk = millerTalkCheck.minigame.getControls(millerFirst);
          if (preAsk.buttons.some((b) => b.key === '2') || !preAsk.buttons.some((b) => b.key === '1') || !preAsk.buttons.some((b) => b.key === 'K')) {
            throw new Error(`Expected Miller-first controls to expose [1] Ask and [K] Knock (no [2] Sign before he asks aloud), got ${preAsk.buttons.map((b) => b.key).join(',')}`);
          }
          const askSpeech = preAsk.buttons.find((b) => b.key === '1').onClick(sound, millerFirst);
          if (modalCalls !== 0 || !/write me a reference/i.test(String(askSpeech)) || !millerFirst.hasDiscovery('miller_208d_grad_app_discussed')) {
            throw new Error(`Miller-first [1] should stay in close-up and speak aloud before opening Form 140-G: modalCalls=${modalCalls} | speech=${askSpeech}`);
          }
          const postAsk = millerTalkCheck.minigame.getControls(millerFirst);
          if (postAsk.buttons.length !== 5) {
            throw new Error(`Expected 5 buttons ([1..4] + [K] Knock) after Miller asks aloud, got ${postAsk.buttons.length}`);
          }
          postAsk.buttons.find((b) => b.key === '1').onClick(sound, millerFirst);
          if (modalCalls !== 1) {
            throw new Error(`Expected [1] Read Form 140-G after ask-aloud to open the letter modal once, got ${modalCalls}`);
          }
          const recMsg = postAsk.buttons.find((b) => b.key === '2').onClick(sound, millerFirst);
          if (/first-year doctoral admit/i.test(String(recMsg)) || !/Registrar/i.test(String(recMsg))) {
            throw new Error(`Recommended response should defer admission to the Registrar instead of declaring instant admission: ${recMsg}`);
          }

          // Verify Huygens Cosmotheoros + Miller Reserve Slip stays pinned to Floor 1 Room 140D under BOTH Floor-1-first & Floor-2-then-Floor-1 builds:
          const r140d = world.floors.find((f) => f.id === '1')?.rooms?.find((r) => r.id === '140D');
          if (!r140d) throw new Error('Missing Floor 1 Room 140D in world data');
          const findCosmoPos = (propSys) => {
            const it = (propSys.builtFloors.get('1')?.interactables || []).find((x) => x.isCosmotheorosReserveSlip);
            return it ? { x: it.x, z: it.z } : null;
          };
          const orderA = new SteampunkPropSystem(world, building, dummyTex, collab);
          orderA.buildFloorProps('1');
          const posA = findCosmoPos(orderA);

          const orderB = new SteampunkPropSystem(world, building, dummyTex, collab);
          orderB.buildFloorProps('2');
          orderB.buildFloorProps('1');
          const posB = findCosmoPos(orderB);

          const posMain = findCosmoPos(props);
          const in140D = (p) => p && Math.hypot(p.x - r140d.center[0], p.z - r140d.center[1]) < 4.5;
          if (!in140D(posA) || !in140D(posB) || !in140D(posMain)) {
            throw new Error(`Huygens Cosmotheoros reserve slip drifted out of BH 140D across floor load orders: A=${JSON.stringify(posA)} B=${JSON.stringify(posB)} main=${JSON.stringify(posMain)}`);
          }

          // ?v=192 Book Restoration & Determinism Check across all 8 floors:
          const getArchivalLabels = (propSys, fid) =>
            (propSys.builtFloors.get(fid)?.interactables || [])
              .filter((x) => /Read (?:Projected Text|Display Screen)/i.test(x.label || ''))
              .map((x) => `${x.label}@${Math.round(x.x)},${Math.round(x.z)}`)
              .sort();
          const f1A = getArchivalLabels(orderA, '1');
          const f1B = getArchivalLabels(orderB, '1');
          const f1M = getArchivalLabels(props, '1');
          let totalWorks = 0;
          let hasMaxwellEM = false;
          let hasMaxwellHeat = false;
          let hasSandReckoner = false;
          for (const fid of ALL_FLOORS) {
            const items = (props.builtFloors.get(fid)?.interactables || []).filter((x) => /Read (?:Projected Text|Display Screen)/i.test(x.label || ''));
            totalWorks += items.length;
            for (const it of items) {
              if (/James Clerk Maxwell|Archimedes/i.test(it.label || '')) {
                let openedTitle = '';
                const probeGm = { openLetterModal: (d) => { openedTitle = `${d?.subject || ''} ${d?.work || ''} ${(d?.body || []).join(' ')}`; }, openReaderModal: (d) => { openedTitle = `${d?.work || ''} ${d?.title || ''}`; }, openTextReader: (d) => { openedTitle = `${d?.work || ''} ${d?.author || ''}`; } };
                const ret = it.action(sound, probeGm);
                const full = `${it.label || ''} ${openedTitle} ${String(ret || '')}`;
                if (/Electricity and Magnetism|1873/i.test(full)) hasMaxwellEM = true;
                if (/Theory of Heat|1871/i.test(full)) hasMaxwellHeat = true;
                if (/Sand-Reckoner|Archimedes/i.test(full)) hasSandReckoner = true;
              }
            }
          }
          if (f1A.length < 35 || totalWorks < 105 || !hasMaxwellEM || !hasMaxwellHeat || !hasSandReckoner) {
            throw new Error(`Archival book count/Maxwell/Archimedes check failed: floor1=${f1A.length}, total=${totalWorks}, hasMaxwellEM=${hasMaxwellEM}, hasMaxwellHeat=${hasMaxwellHeat}, hasSandReckoner=${hasSandReckoner}`);
          }
          if (f1A.join('|') !== f1B.join('|') || f1A.join('|') !== f1M.join('|')) {
            throw new Error(`Floor 1 archival work assignments shifted between load orders! A=${f1A.length} B=${f1B.length} M=${f1M.length}`);
          }
        }

        // ?v=191 Checks:
        // (F) 161D Crimson Mug Tally -> Samovar Second Cup -> 446G Lindqvist “SEVEN. I COUNTED.” + Pod 4 208D 2->3 Blink Window Reply:
        {
          const teaTraveler = makeFullStub();
          teaTraveler.activeRelays = new Set(['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist']);
          const mugItem = (props.builtFloors.get('1')?.interactables || []).find((it) => it.is161DCrimsonMug);
          const samovarItem = (props.builtFloors.get('1')?.interactables || []).find((it) => it.is161DSamovar);
          const plot446Item = (props.builtFloors.get('4')?.interactables || []).find((it) => it.is446GEphemerisPlotter);
          if (!mugItem || !samovarItem || !plot446Item) {
            throw new Error(`Missing 161D mug/samovar or 446G plotter for ?v=191 tea test: mug=${!!mugItem} samovar=${!!samovarItem} plot=${!!plot446Item}`);
          }
          const mugTxt = mugItem.action(sound, teaTraveler);
          if (!/Your turn\. I did the last six/i.test(String(mugTxt)) || !teaTraveler.hasDiscovery('bh161d_mug_tally_seen')) {
            throw new Error(`Unexpected 161D mug tally text: ${mugTxt}`);
          }
          const preTeaCtrl = plot446Item.minigame.getControls(teaTraveler);
          if (preTeaCtrl.buttons.length !== 0) {
            throw new Error('446G should not offer “I made yours.” before pouring tea in 161D');
          }
          const pourTxt = samovarItem.action(sound, teaTraveler);
          if (!/porcelain clink/i.test(String(pourTxt)) || !teaTraveler.hasDiscovery('bh161d_poured_lindqvist_tea')) {
            throw new Error(`Unexpected 161D samovar pour response: ${pourTxt}`);
          }
          const postTeaCtrl = plot446Item.minigame.getControls(teaTraveler);
          if (postTeaCtrl.buttons.length !== 1) {
            throw new Error(`Expected 446G to offer 1 “I made yours.” button after pouring tea, got ${postTeaCtrl.buttons.length}`);
          }
          let delayedToast = '';
          teaTraveler.showToast = (msg) => { delayedToast = String(msg || ''); };
          const mlReply = postTeaCtrl.buttons[0].onClick(sound, teaTraveler);
          if (!/falls silent/i.test(String(mlReply)) || teaTraveler.hasDiscovery('w3vc_446g_lindqvist_tea_replied')) {
            throw new Error(`Expected 446G guard key to pause in real silence before Lindqvist answers: reply=${mlReply}`);
          }
          await new Promise((r) => setTimeout(r, 2100));
          if (!/SEVEN\. I COUNTED/i.test(delayedToast) || !/GLAD YOU’RE AWAKE/i.test(delayedToast) || !teaTraveler.hasDiscovery('w3vc_446g_lindqvist_tea_replied')) {
            throw new Error(`Expected Lindqvist 446G reply after 2s Cassini-gap pause, got: ${delayedToast}`);
          }

          // Pod 4 -> Porter 208D Living Window Sightline, Cone, Pause-Turn-Away, 2->3 Blink Reply, & Bench Knock Recognition:
          const winScene = new THREE.Scene();
          props.buildGlobalEvaPod4(winScene);
          const toggleLampsFn = extractMethod('_toggleEvaPodHeadlamps');
          const podTraveler = makeFullStub();
          podTraveler.props = props;
          podTraveler.showToast = () => {};
          podTraveler.podFlight = { active: true, headlamps: false, millerBlinkStamps: [] };
          props.evaPodState.status = 1;
          props.evaPodState.isLocalPilot = true;

          // 1. Occluded northern position (-77.5, 6.45, -55) facing south (yaw = PI) -> MUST NOT trigger!
          props.evaPodState.x = -77.5; props.evaPodState.y = 6.45; props.evaPodState.z = -55.0;
          props.evaPodState.yaw = Math.PI; props.evaPodState.pitch = 0;
          toggleLampsFn.call(podTraveler); toggleLampsFn.call(podTraveler); toggleLampsFn.call(podTraveler);
          if (props.miller208DWindow.stage !== 0 || props.miller208DWindow.replyQueue.length !== 0) {
            throw new Error('Occluded northern Pod 4 position should NOT trigger Porter 208D window reply!');
          }

          // 2. Southern position (-77.5, 6.45, 65) facing 65 deg off-axis -> MUST NOT trigger!
          podTraveler.podFlight.headlamps = false;
          props.evaPodState.z = 65.0; props.evaPodState.yaw = (65 * Math.PI) / 180;
          toggleLampsFn.call(podTraveler); toggleLampsFn.call(podTraveler); toggleLampsFn.call(podTraveler);
          if (props.miller208DWindow.stage !== 0 || props.miller208DWindow.replyQueue.length !== 0) {
            throw new Error('65 deg off-axis Pod 4 aim should NOT trigger Porter 208D window reply!');
          }

          // 3. Clear southern approach (-77.5, 6.45, 65) facing straight north (yaw = 0) -> first double-blink draws 2-blink reply:
          podTraveler.podFlight.headlamps = false;
          props.evaPodState.yaw = 0;
          toggleLampsFn.call(podTraveler); toggleLampsFn.call(podTraveler); toggleLampsFn.call(podTraveler);
          if (props.miller208DWindow.stage !== 1 || props.miller208DWindow.replyQueue.length !== 5) {
            throw new Error(`Expected first clear Pod 4 double-blink to queue 2-blink reply (stage=1, len=5), got stage=${props.miller208DWindow.stage}, len=${props.miller208DWindow.replyQueue.length}`);
          }
          for (let step = 0; step < 30; step++) props.updateGlobalEvaPod4(step * 0.1, 0.1);

          // 4. Second double-blink, turning away during the 1.05s pause -> MUST NOT credit discovery!
          toggleLampsFn.call(podTraveler); toggleLampsFn.call(podTraveler); toggleLampsFn.call(podTraveler); toggleLampsFn.call(podTraveler);
          if (podTraveler.hasDiscovery('pod4_208d_window_three_blinks')) {
            throw new Error('Discovery must NOT be recorded immediately before the third blink plays!');
          }
          props.evaPodState.yaw = Math.PI; // pilot turns away during pause!
          for (let step = 0; step < 40; step++) props.updateGlobalEvaPod4(step * 0.1, 0.1);
          if (podTraveler.hasDiscovery('pod4_208d_window_three_blinks')) {
            throw new Error('Pilot who turned away during the pause should NOT receive pod4_208d_window_three_blinks!');
          }

          // 5. Clear second double-blink while staying aimed through the 3rd blink -> credits discovery cleanly!
          props.evaPodState.yaw = 0;
          podTraveler.podFlight.headlamps = false;
          toggleLampsFn.call(podTraveler); toggleLampsFn.call(podTraveler); toggleLampsFn.call(podTraveler);
          if (podTraveler.hasDiscovery('pod4_208d_window_three_blinks')) {
            throw new Error('Discovery must wait until the third blink actually plays!');
          }
          for (let step = 0; step < 40; step++) props.updateGlobalEvaPod4(step * 0.1, 0.1);
          if (!podTraveler.hasDiscovery('pod4_208d_window_three_blinks')) {
            throw new Error('Expected watching all 3 blinks from clear southern approach to record pod4_208d_window_three_blinks!');
          }

          // 6. Miller's timed 2->2+1 bench knock + repeat "first author" [T] tap + real KeyK/KeyT/Digit2/Digit5 key routing + legacy v191 Notebook preservation:
          const knockToasts = [];
          podTraveler.showToast = (m) => knockToasts.push(String(m || ''));
          const knockBtn = millerTalkCheck.minigame.getControls(podTraveler).buttons.find((b) => b.key === 'K');
          if (!knockBtn) throw new Error('Missing [K] Knock Twice on Oak Workbench button in Porter 208D');
          const k0 = knockBtn.onClick(sound, podTraveler);
          if (!/knock twice/i.test(String(k0)) || podTraveler.hasDiscovery('miller_208d_bench_knock_tested')) {
            throw new Error(`First bench knock should unfold over time before revealing third tap: k0=${k0}`);
          }
          await new Promise((r) => setTimeout(r, 1550));
          if (
            !podTraveler.hasDiscovery('miller_208d_bench_knock_tested') ||
            !knockToasts.some((m) => /third tap/i.test(m) && /considerably closer than I estimated/i.test(m))
          ) {
            throw new Error(`Timed bench knock failed to unfold third tap & recognition: toasts=${JSON.stringify(knockToasts)}`);
          }

          // Repeat knock -> wait past 820ms (not yet offered!) -> after 1080ms (both answering taps finished!),
          // [T] "Tap" appears, survives Floor 2 animation ticks, and peeking at the yellow pad catches "SUBJECT IS READING THIS."!
          knockToasts.length = 0;
          const kRepeat = millerTalkCheck.minigame.getControls(podTraveler).buttons.find((b) => b.key === 'K').onClick(sound, podTraveler);
          if (!/knock twice/i.test(String(kRepeat))) throw new Error(`Unexpected repeat knock initial beat: ${kRepeat}`);
          await new Promise((r) => setTimeout(r, 900));
          if (millerTalkCheck.minigame.getControls(podTraveler).buttons.some((b) => b.key === 'T')) {
            throw new Error('[T] Tap must NOT become available at 900ms before Miller finishes his second answering tap at 990ms!');
          }
          await new Promise((r) => setTimeout(r, 260));
          const tapBtn = millerTalkCheck.minigame.getControls(podTraveler).buttons.find((b) => b.key === 'T');
          if (!tapBtn || tapBtn.label !== 'Tap' || !knockToasts.some((m) => /handle first/i.test(m))) {
            throw new Error(`Repeat knock failed to slide screwdriver handle-first and expose [T] "Tap": btn=${JSON.stringify(tapBtn)} toasts=${JSON.stringify(knockToasts)}`);
          }
          // Tick Floor 2 animators while waiting (pre-Form-140-G!) -> [T] and bench screwdriver must persist!
          for (const fn of (props.builtFloors.get('2')?.animators || [])) fn(5.0, 0.016);
          const padItem = (props.builtFloors.get('2')?.interactables || []).find((it) => /Working Paper|Legal Pad/i.test(it.label || ''));
          if (!padItem) throw new Error('Missing Miller 208D yellow legal pad interactable');
          const discBeforePeek = podTraveler.discoveries.size;
          podTraveler.inspectState = { active: false };
          const peekText = padItem.action(sound, podTraveler);
          if (!/NO REPLY/i.test(String(peekText)) || !/SUBJECT IS READING THIS/i.test(String(peekText))) {
            throw new Error(`Peeking at yellow pad while Miller waits failed to show penciled note: ${peekText}`);
          }
          if (podTraveler.discoveries.size !== discBeforePeek) {
            throw new Error(`Peeking at yellow pad while Miller waits must not record a discovery (before=${discBeforePeek}, after=${podTraveler.discoveries.size})`);
          }

          const authorReply = tapBtn.onClick(sound, podTraveler);
          if (!/first author/i.test(String(authorReply)) || !podTraveler.hasDiscovery('miller_208d_first_author_tap')) {
            throw new Error(`Supplying third tap failed to trigger first-author response: ${authorReply}`);
          }

          // ?v=195/v196 Verify Miller's yellow legal pad reflects co-authorship after [T], legacy v194 save upgrades automatically,
          // resetSessionState clears pending [T], & green berth manifest reflects millerResidencyChoice:
          let openedPadDoc = null;
          podTraveler.inspectState = { active: true, item: padItem };
          podTraveler.openLetterModal = (d) => { openedPadDoc = d; };
          padItem.action(sound, podTraveler);
          if (!/First author/i.test(String(openedPadDoc?.from || ''))) {
            throw new Error(`Expected Miller working paper to reflect co-authorship after [T] tap, got from=${openedPadDoc?.from}`);
          }
          // Legacy v194 coauthor save with previously saved solo draft upgrades automatically via _refreshDynamicSavedDocs():
          const v194CoAuthor = makeFullStub();
          v194CoAuthor.discoveries.add('miller_208d_first_author_tap');
          v194CoAuthor.savedDocs.set('miller_208d_coupled_automata_working_paper', {
            id: 'miller_208d_coupled_automata_working_paper',
            from: 'John H. Miller · Room 208D (Social & Decision Sciences / Santa Fe Institute)',
            signoff: '— JOHN H. MILLER, PORTER 208D (STILL WAITING FOR THE SANTA FE CONNECTING SHUTTLE) —',
          });
          v194CoAuthor._refreshDynamicSavedDocs();
          if (!/First author/i.test(String(v194CoAuthor.savedDocs.get('miller_208d_coupled_automata_working_paper')?.from || ''))) {
            throw new Error('Legacy v194 coauthor save failed to upgrade saved Notebook working paper byline!');
          }
          // Resetting progress while Miller is waiting clears [T] cleanly:
          props.resetSessionState();
          const freshAfterReset = makeFullStub();
          if (millerTalkCheck.minigame.getControls(freshAfterReset).buttons.some((b) => b.key === 'T')) {
            throw new Error('resetSessionState failed to clear Miller awaitingThirdTap [T] button!');
          }
          const berthStub = makeFullStub();
          berthStub.millerResidencyChoice = 'recommend';
          const berthRec = berthStub._buildDynamicStationDoc('foyer_176_east_forecourt_berth_card');
          berthStub.millerResidencyChoice = 'self_first_term';
          const berthSelf = berthStub._buildDynamicStationDoc('foyer_176_east_forecourt_berth_card');
          if (!/signed reference on Prof\. Miller’s Form 140-G/i.test(berthRec.body.join(' ')) || !/hold the BH 161D autumn matriculation term yourself/i.test(berthSelf.body.join(' '))) {
            throw new Error('Green berth manifest failed to reflect millerResidencyChoice (recommend vs self_first_term)');
          }

          // Verify key-matching logic prevents unintended Digit2 (pre-ask) and Digit5 (post-ask) while firing KeyK & KeyT:
          const resolveKeyIdx = (keysArr, code) => {
            let wantedKey = '';
            if (/^Digit[1-9]$/.test(code)) wantedKey = code.slice(5);
            else if (/^Key[A-Z]$/.test(code)) {
              const letter = code.slice(3);
              if (keysArr.includes(letter)) wantedKey = letter;
            }
            if (!wantedKey) return -1;
            let idx = keysArr.indexOf(wantedKey);
            const hasExplicitKeys = keysArr.some((k) => Boolean(k));
            if (idx < 0 && !hasExplicitKeys && /^Digit[1-6]$/.test(code)) idx = Number(wantedKey) - 1;
            return idx;
          };
          if (resolveKeyIdx(['1', 'K'], 'KeyK') !== 1 || resolveKeyIdx(['1', 'K'], 'Digit2') !== -1) {
            throw new Error('Pre-ask Close-Up keyboard routing failed for KeyK vs Digit2');
          }
          if (resolveKeyIdx(['1', '2', '3', '4', 'K'], 'KeyK') !== 4 || resolveKeyIdx(['1', '2', '3', '4', 'K'], 'Digit5') !== -1) {
            throw new Error('Post-ask Close-Up keyboard routing failed for KeyK vs Digit5');
          }
          if (resolveKeyIdx(['1', 'T'], 'KeyT') !== 1) {
            throw new Error('Close-Up keyboard routing failed for KeyT');
          }

          // Verify legacy v191 save (miller_208d_window_three_discussed WITHOUT miller_208d_bench_knock_tested) preserves old confession summary:
          const legacyV191 = makeFullStub();
          legacyV191.discoveries.add('pod4_208d_window_three_blinks');
          legacyV191.discoveries.add('miller_208d_window_three_discussed');
          const legCard = legacyV191._getNotebookCardMeta('miller_208d_window_three_discussed');
          if (!/wanted to see if you’d do three/i.test(String(legCard?.summary || '')) || /bench/i.test(String(legCard?.summary || ''))) {
            throw new Error(`Legacy v191 Notebook card rewrote history: ${JSON.stringify(legCard)}`);
          }
          legacyV191.discoveries.add('miller_208d_bench_knock_tested');
          const benchCard = legacyV191._getNotebookCardMeta('miller_208d_window_three_discussed');
          if (!/considerably closer/i.test(String(benchCard?.summary || ''))) {
            throw new Error(`v192+ bench-knock Notebook card missing expected recognition text: ${JSON.stringify(benchCard)}`);
          }

          // ?v=197 Witness discipline: peeking or inspecting pad diagram alone must NEVER leak Miller's 319H dissent in [G] Directory:
          const miller208Highlight = {
            id: 'miller_208d',
            title: 'John Miller’s Workshop — Automaton Bench',
            desc: 'Room 208D in Social & Decision Sciences: a workbench with an ivory-geared model and yellow legal pads.',
          };
          const padOnlyStub = makeFullStub();
          const dirFresh = dirViewFn.call(padOnlyStub, miller208Highlight);
          if (/Dissenting|319H/i.test(`${dirFresh.title} ${dirFresh.desc} ${dirFresh.statusPill}`)) {
            throw new Error(`Fresh [G] Directory card leaked Miller 319H dissent: ${JSON.stringify(dirFresh)}`);
          }
          padOnlyStub.discoveries.add('miller_208d_automaton_pad');
          const dirPadOnly = dirViewFn.call(padOnlyStub, miller208Highlight);
          if (dirPadOnly.statusPill !== '✓ Pad Observed' || /Dissenting|319H/i.test(`${dirPadOnly.title} ${dirPadOnly.desc}`)) {
            throw new Error(`Pad-only [G] Directory card leaked Miller 319H dissent: ${JSON.stringify(dirPadOnly)}`);
          }
          padOnlyStub.discoveries.add('miller_208d_paper_read');
          const dirPaperRead = dirViewFn.call(padOnlyStub, miller208Highlight);
          if (dirPaperRead.statusPill !== '✓ Paper Logged' || !/319H/i.test(dirPaperRead.title)) {
            throw new Error(`Paper-read [G] Directory card did not unlock 319H dissent: ${JSON.stringify(dirPaperRead)}`);
          }
          const ballotOnlyStub = makeFullStub();
          ballotOnlyStub.discoveries.add('quorum_319h_ballot_plate');
          const dirBallotOnly = dirViewFn.call(ballotOnlyStub, miller208Highlight);
          if (dirBallotOnly.statusPill !== '○ Dissenting Voter' || !/319H/i.test(dirBallotOnly.title)) {
            throw new Error(`319H ballot plate did not unlock Dissenting Voter card: ${JSON.stringify(dirBallotOnly)}`);
          }

          // ?v=197 Hunt Library Return Account on NeXTcube + Miller 208D [H] "I used to walk there." beat:
          const nextcubeItem = (props.builtFloors.get('1')?.interactables || []).find((it) => it.minigame?.id === 'nextcube_hunt_account');
          if (!nextcubeItem) {
            throw new Error('Missing Floor 1 NeXTcube Hunt Library account minigame (nextcube_hunt_account)');
          }
          const huntVisitor = makeFullStub();
          if (millerTalkCheck.minigame.getControls(huntVisitor).buttons.some((b) => b.key === 'H')) {
            throw new Error('Miller 208D must NOT expose [H] Hunt Library Return Entry before inspecting NeXTcube returns!');
          }
          const listReturnsBtn = nextcubeItem.minigame.getControls(huntVisitor).buttons.find((b) => b.key === '1');
          if (!listReturnsBtn || !/List returns/i.test(listReturnsBtn.label || '')) {
            throw new Error(`NeXTcube missing [1] List returns button: ${JSON.stringify(listReturnsBtn)}`);
          }
          const returnsResp = listReturnsBtn.onClick(sound, huntVisitor);
          if (
            !/RESIDENT GRADUATE FELLOW · BH 161D/i.test(String(returnsResp)) ||
            !/Return to Hunt Library, Oakland/i.test(String(returnsResp)) ||
            !/Fines suspended while in transit/i.test(String(returnsResp)) ||
            !huntVisitor.hasDiscovery('nextcube_hunt_return_expected')
          ) {
            throw new Error(`NeXTcube [1] List returns failed expected payload or discovery: ${returnsResp}`);
          }
          const millerHuntBtn = millerTalkCheck.minigame.getControls(huntVisitor).buttons.find((b) => b.key === 'H');
          if (!millerHuntBtn || !/Hunt Library Return Entry/i.test(millerHuntBtn.label || '')) {
            throw new Error(`Miller 208D failed to expose [H] Show Hunt Library Return Entry after NeXTcube lookup: ${JSON.stringify(millerHuntBtn)}`);
          }
          const oaklandReply = millerHuntBtn.onClick(sound, huntVisitor);
          if (!/I used to walk there\./i.test(String(oaklandReply)) || !huntVisitor.hasDiscovery('miller_208d_oakland_walk_discussed')) {
            throw new Error(`Miller [H] Hunt Library reply failed: ${oaklandReply}`);
          }
          if (resolveKeyIdx(['1', 'H'], 'KeyH') !== 1) {
            throw new Error('Close-Up keyboard routing failed for KeyH');
          }
        }
      } finally {
        globalThis.localStorage = prevLS;
      }
    }

    // ?v=176 Wall-clipping / near-plane vs. collision-standoff regression test across all 8 floors:
    {
      const mainCode = fs.readFileSync('./js/main.js', 'utf8');
      const rMatch = mainCode.match(/const\s+PLAYER_RADIUS\s*=\s*([0-9.]+)/);
      const nMatch = mainCode.match(/const\s+INDOOR_CAMERA_NEAR\s*=\s*([0-9.]+)/);
      if (!rMatch || !nMatch) {
        throw new Error('Missing PLAYER_RADIUS or INDOOR_CAMERA_NEAR constants in js/main.js');
      }
      const playerRadius = parseFloat(rMatch[1]);
      const indoorNear = parseFloat(nMatch[1]);
      const tanHalfFov = Math.tan((68 * 0.5 * Math.PI) / 180);
      for (const aspect of [16 / 9, 21 / 9, 32 / 9]) {
        const cornerReach = indoorNear * Math.sqrt(1 + tanHalfFov * tanHalfFov * (1 + aspect * aspect));
        if (cornerReach >= playerRadius - 0.045) {
          throw new Error(
            `Camera near frustum corner (${cornerReach.toFixed(3)}m at aspect=${aspect.toFixed(2)}) too close to PLAYER_RADIUS (${playerRadius}m) — risk of wall peeking!`
          );
        }
      }
      if (!mainCode.includes('_getEffectiveColliders()')) {
        throw new Error('Expected unified _getEffectiveColliders() in js/main.js');
      }
      // Verify every doorway passage across all 8 floors clears playerRadius with >= 10cm margin:
      for (const fid of ALL_FLOORS) {
        const bf = building.builtFloors.get(fid);
        for (const dp of (bf.doorPassages || [])) {
          let best = Infinity;
          for (const c of bf.colliders) {
            const vx = c.x2 - c.x1, vz = c.z2 - c.z1;
            const l2 = vx * vx + vz * vz;
            if (l2 < 1e-8) continue;
            const t = Math.max(0, Math.min(1, ((dp.x - c.x1) * vx + (dp.z - c.z1) * vz) / l2));
            const d = Math.hypot(dp.x - (c.x1 + t * vx), dp.z - (c.z1 + t * vz));
            if (d < best) best = d;
          }
          if (best < playerRadius + 0.10) {
            throw new Error(`Doorway on Floor ${fid} at (${dp.x.toFixed(2)}, ${dp.z.toFixed(2)}) too tight (${best.toFixed(3)}m) for PLAYER_RADIUS=${playerRadius}m`);
          }
        }
      }
      // ?v=181 Integrated-GPU Draw-Call Culling, Door Consolidation, & Spatial Light-Pool Regression Suite:
      {
        const gpuReMatch = mainCode.match(/this\.isIntegratedGpu\s*=\s*(\/[^;]+\/[a-z]*)\.test/);
        if (!gpuReMatch) {
          throw new Error('Missing this.isIntegratedGpu regex detector in js/main.js');
        }
        const gpuRe = eval(gpuReMatch[1]);
        if (!gpuRe.test('ANGLE (Intel, Intel(R) Graphics (0x00007D45) Direct3D11 vs_5_0 ps_5_0, D3D11)')) {
          throw new Error('isIntegratedGpu failed to match visitor Intel(R) Graphics D3D11 telemetry string');
        }
        if (gpuRe.test('ANGLE (Intel, Intel(R) Arc(TM) A770 Graphics Direct3D11)') || gpuRe.test('Apple M3 Pro')) {
          throw new Error('isIntegratedGpu falsely flagged discrete Intel Arc or Apple M3 Pro GPU');
        }

        const bf1 = building.builtFloors.get('1');
        const pf1 = props.builtFloors.get('1');
        let bf1MeshCount = 0;
        let bf1LiveLights = 0;
        bf1.group.traverse((o) => {
          if (o.isMesh) bf1MeshCount++;
          if (o.isLight && o.visible) bf1LiveLights++;
        });
        if (bf1MeshCount > 1400) {
          throw new Error(`Expected merged sliding door leaves & plaque frames to keep Floor 1 building meshes <= 1400, got ${bf1MeshCount}`);
        }
        if (bf1LiveLights !== 0 || !Array.isArray(bf1.lightSources) || bf1.lightSources.length < 10) {
          throw new Error(`Expected Floor 1 corridor lights to be virtual lightSources (live=${bf1LiveLights}, anchors=${bf1.lightSources?.length})`);
        }

        // Verify global EVA Pod 4 SpotLight & PointLight stay disabled when parked & far from Pod Bay 4:
        const evaTestScene = new THREE.Scene();
        const evaRig = props.buildGlobalEvaPod4(evaTestScene);
        props._evaLightsNearCamera = false;
        props.evaPodState.status = 0;
        props.updateGlobalEvaPod4(5.0, 0.016);
        if (evaRig.headSpot.visible || evaRig.podLight.visible) {
          throw new Error('Expected EVA Pod 4 SpotLight and PointLight to remain visible=false while docked & far from Pod Bay 4');
        }
        props._evaLightsNearCamera = true;
        props.updateGlobalEvaPod4(5.1, 0.016);
        if (!evaRig.headSpot.visible || !evaRig.podLight.visible) {
          throw new Error('Expected EVA Pod 4 lights to activate when near Pod Bay 4 or flying');
        }
        props._evaLightsNearCamera = false;
        props.updateGlobalEvaPod4(5.2, 0.016);

        // Extract and exercise runtime _ensureFloorSpatialIndex, _syncIndoorDistanceCulling, _restoreFloorVisibility, & _syncSpatialLightPool:
        const idxStart = mainCode.indexOf('  _ensureFloorSpatialIndex(');
        const idxEnd = mainCode.indexOf('  async ensureFloorLoaded(');
        if (idxStart < 0 || idxEnd <= idxStart) {
          throw new Error('Could not locate spatial index / culling methods in js/main.js');
        }
        const origUMW = THREE.Object3D.prototype.updateMatrixWorld;
        const cullUMW = function (force) {
          if (!this.visible && !force) return;
          origUMW.call(this, force);
        };
        const CullHarness = new Function('THREE', '_cullableUpdateMatrixWorld', `return class { ${mainCode.slice(idxStart, idxEnd)} };`)(
          THREE,
          cullUMW
        );
        const testScene = new THREE.Scene();
        const hull1 = building.getExteriorHullGroupForFloor('1');
        testScene.add(bf1.group, pf1.group, hull1);
        const cam = new THREE.PerspectiveCamera(68, 1280 / 665, indoorNear, 1250);
        cam.rotation.order = 'YXZ';
        const lightPool = Array.from({ length: 6 }, (_, i) => {
          const pt = new THREE.PointLight('#ffcf84', 0, 22, 1.55);
          pt.visible = i < 3;
          testScene.add(pt);
          return pt;
        });
        const lantern = new THREE.PointLight('#ffcf86', 1.65, 18, 1.5);
        testScene.add(lantern);
        const h = Object.assign(new CullHarness(), {
          building,
          props,
          activeFloorId: '1',
          activeBuilding: bf1,
          activeProps: pf1,
          started: true,
          podFlight: { active: false },
          inspectState: { active: false, closing: false },
          _evaVisiblePropFloors: new Set(),
          camera: cam,
          pos: new THREE.Vector3(),
          currentRoom: null,
          _perfTier: 1,
          _activeLightPoolCount: 3,
          _lightCandidatesScratch: [],
          _lightPool: lightPool,
          inspectLight: new THREE.PointLight('#fff0d2', 0, 4.8, 1.35),
        });

        for (const [label, vx, vz] of [
          ['161D', 146.55, -17.15],
          ['176_east', 105.92, -1.62],
          ['140E', 52.38, 10.09],
          ['176_mid', 22.72, -2.91],
        ]) {
          const fy = building.getFloorY('1', vx);
          h.pos.set(vx, fy + 1.68, vz);
          h.currentRoom = building.findRoomAt('1', vx, vz);
          cam.position.copy(h.pos);
          cam.rotation.set(0, Math.PI * 0.5, 0);
          cam.updateMatrixWorld(true);
          cam.updateProjectionMatrix();
          h._syncIndoorDistanceCulling(true);
          h._syncSpatialLightPool();
          testScene.updateMatrixWorld();

          const frustum = new THREE.Frustum().setFromProjectionMatrix(
            new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
          );
          let drawCalls = 0;
          let activeLights = 0;
          const walkVis = (o) => {
            if (!o.visible) return;
            if (o.isPointLight) activeLights++;
            if (o.isMesh) {
              if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
              const sph = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);
              if (!o.frustumCulled || frustum.intersectsSphere(sph)) drawCalls++;
            }
            for (const ch of o.children) walkVis(ch);
          };
          walkVis(testScene);
          if (drawCalls > 1600) {
            throw new Error(`Expected Tier-1 Floor 1 drawCalls <= 1600 at ${label}, got ${drawCalls}`);
          }
          if (activeLights !== 4) {
            throw new Error(`Expected constant 4 active PointLights (lantern + 3 pool) in Tier 1 at ${label}, got ${activeLights}`);
          }
        }

        // Verify returning to exterior title / EVA flight restores 100% of floor visibility cleanly:
        h.started = false;
        h._syncIndoorDistanceCulling(true);
        if (!pf1._allRestored || !bf1._allRestored || pf1._cullClusters.some((c) => c.obj.visible !== c.baseVisible)) {
          throw new Error('Failed to restore all culled Floor 1 prop/door meshes on exterior view transition');
        }

        // ?v=182 Floor 1 Witness-Boundary & 161D Spatial Sightline Regression Checks:
        const spSrc182 = fs.readFileSync('./js/steampunk.js', 'utf8');
        if (/03:46 ECHO:\s*3:27:13|PORTER B6 · 3:27:13/.test(spSrc182) || /PORTER B6 · 3:27:13/.test(mainCode)) {
          throw new Error('Anachronistic 3:27:13 factory stamp remained on BH 161D pre-B6 clock tag or Thread I');
        }
        const f1Inter = pf1.interactables || [];
        const clk161d = f1Inter.find((it) => /Lounge Secondary Wall-Clock/i.test(String(it.label)));
        const sam161d = f1Inter.find((it) => /Graduate Lounge Tea Samovar/i.test(String(it.label)));
        const note161d = f1Inter.find((it) => /03:46 Warden Note/i.test(String(it.label)));
        const desk145c = f1Inter.find((it) => it.is145CCausalDesk);
        const desk132 = f1Inter.find((it) => it.is132BayesDesk);
        if (!clk161d || !sam161d || !note161d || !desk145c || !desk132) {
          throw new Error('Missing expected Floor 1 narrative interactables (161D clock/samovar/note, 145C, or 132)');
        }
        let openedDoc = null;
        const freshGm = {
          activeRelays: new Set(),
          discoveries: new Set(),
          inspectState: { active: false },
          hasDiscovery(id) { return this.discoveries.has(id); },
          recordDiscovery(id) { const n = !this.discoveries.has(id); this.discoveries.add(id); return n; },
          openLetterModal(d) { openedDoc = d; },
        };
        const preClkMsg = clk161d.action(sound, freshGm);
        const preSamMsg = sam161d.action(sound, freshGm);
        note161d.action(sound, freshGm);
        const wakeDoc = openedDoc;
        if (/3:27:13/.test(preClkMsg) || /3:27:13/.test(preSamMsg) || /3:27:13/.test(String(wakeDoc?.postscript || ''))) {
          throw new Error('BH 161D pre-B6 clock, samovar, or wake-up note leaked 03:27:13 before Porter B6 was visited');
        }
        if (!/bookcase screen/i.test(preSamMsg) || !/ARM INSIDE THRESHOLD/i.test(wakeDoc.body.join(' '))) {
          throw new Error('BH 161D samovar sightline or threshold slip detail missing');
        }
        freshGm.discoveries.add('b6_hyperfine_lag_plate');
        const postClkMsg = clk161d.action(sound, freshGm);
        const postSamMsg = sam161d.action(sound, freshGm);
        if (!/03:27:13|-18m 47s|−18m 47s/.test(postClkMsg) || !/03:27:13/.test(postSamMsg)) {
          throw new Error('BH 161D clock or samovar failed to upgrade after Porter B6 discovery');
        }
        openedDoc = null;
        freshGm.inspectState.active = true;
        desk145c.action(sound, freshGm);
        const doc145c = openedDoc;
        openedDoc = null;
        desk132.action(sound, freshGm);
        const doc132 = openedDoc;
        if (/Maintenance Clamps|:30\/:31/i.test(doc145c?.body?.join(' ') || '') || /:30\/:31 maintenance clamping/i.test(doc132?.body?.[0] || '')) {
          throw new Error('Floor 1 BH 145C or PH 132 seminar document leaked pre-A27B :30/:31 maintenance clamping');
        }

        // ?v=183 Cross-Floor BH 161F <-> BH 259 Bolide Consistency, FIELD_JOURNALS Harmony, & B48/B50 Witness Bounds:
        const setpSrc183 = fs.readFileSync('./js/setpieces.js', 'utf8');
        if (/Orbit 41,194|1\.84 kg|0\.18 s/i.test(spSrc182) || /Orbit 41,194/i.test(mainCode)) {
          throw new Error('Stale Orbit 41,194 / 1.84 kg / 0.18 s bolide figures remained in BH 259 or main.js');
        }
        if (/through Room 188|condensed between the desks|forty hours of the bombardment/i.test(setpSrc183)) {
          throw new Error('Stale prototype lore contradictions remained in FIELD_JOURNALS (setpieces.js)');
        }
        const pf2 = props.builtFloors.get('2');
        const peri259 = (pf2?.interactables || []).find((it) => it.is259WhipplePeriscope);
        openedDoc = null;
        freshGm.inspectState.active = true;
        peri259?.action(sound, freshGm);
        if (!/Orbit 41,207/i.test(openedDoc?.body?.[0] || '') || !/410-kilogram carbonaceous chondrite/i.test(openedDoc?.body?.[0] || '')) {
          throw new Error('BH 259 Whipple log failed to match BH 161F Orbit 41,207 410 kg carbonaceous chondrite');
        }
        const pfB5 = props.builtFloors.get('B.5');
        const lockerB50 = (pfB5?.interactables || []).find((it) => it.isB50SeveranceLocker);
        openedDoc = null;
        lockerB50?.action(sound, freshGm);
        if (/tine buffing/i.test(openedDoc?.body?.join(' ') || '')) {
          throw new Error('Mezzanine B50 Scaife log leaked unverified tine buffing prior to A27B/254');
        }

        // ?v=184 Bench Memo Physics, Historical Attribution, Witness Bounds, & Complete RECORD_FOLLOW_LEADS Coverage:
        const antiqSrc184 = fs.readFileSync('./js/antiquities.js', 'utf8');
        if (/Station B switched from its familiar 13-pulse confirmation beat to raw 1420\.405 MHz/i.test(spSrc182)) {
          throw new Error('Floor 3 Room 332P slip still falsely claims passive Station B transmitted 1420.405 MHz combs at 03:32');
        }
        if (/Are the Riemannians bombarding the building/i.test(spSrc182) || !/2 -> 3 -> 5 -> 7 -> 11/.test(spSrc182)) {
          throw new Error('Floor 3 Room 321 IPL-V trace missing (2 -> 3 -> 5 -> 7 -> 11) prime pointer cadence or retains stale prototype note');
        }
        if (/1,127-second acoustic phase relaxation/i.test(spSrc182)) {
          throw new Error('Level A Room A7C Pluto log still leaks pre-B6 1,127-second timing figure');
        }
        if (/IMPLICATION FOR THE 03:30 ALARM|rubber-jawed service clamp/i.test(antiqSrc184)) {
          throw new Error('Floor 1 Room 107H 1948 Zener assay still leaks anachronistic 03:30 alarm / rubber-jawed clamp spoiler');
        }
        const benchDocIds184 = [
          'seismo_c1_guillotine_recoil_record',
          'wheatstone_c1_leeds_northrup_assay',
          'flume_b7_harold_thomas_flood_memo',
          'vacjar_b52_nichols_stern_foreline_memo',
          'pluto_a7c_custodian_occupancy_log',
          'pdp11_a55a_wulf_bell_cmmp_memo',
          'chladni_107h_clarence_zener_assay',
          'registrar_140f_twin_campus_custody_slip',
          'moniac_222d_gsia_stabilization_memo',
          'albion_233a_porter_garnett_colophon',
          'lt_321_ipl_v_orbital_subgoal_trace',
          'tachisto_332p_perceptual_chunking_slip',
          'lisp_340a_anderson_fahlman_memo',
          'interferometer_436d_brashear_michelson_memo',
        ];
        const leadsBlock184 = mainCode.split('const RECORD_FOLLOW_LEADS = {')[1]?.split('\n};')[0] || '';
        const resolverBlock184 = mainCode.split('_isFollowLeadResolved(lead) {')[1]?.split('\n  }\n')[0] || '';
        for (const docId of benchDocIds184) {
          if (!new RegExp(`^\\s*${docId}\\s*:\\s*\\[`, 'm').test(leadsBlock184)) {
            throw new Error(`Missing RECORD_FOLLOW_LEADS entry for apparatus bench document ${docId}`);
          }
        }
        for (const m of leadsBlock184.matchAll(/\{\s*id:\s*'([^']+)'([^}]*)\}/g)) {
          const lid = m[1];
          const rest = m[2] || '';
          if (!/relayId\s*:/.test(rest) && !resolverBlock184.includes(`case '${lid}':`)) {
            throw new Error(`Follow-lead id '${lid}' in RECORD_FOLLOW_LEADS lacks resolution case in _isFollowLeadResolved`);
          }
        }

        // ?v=185 Static Witness-Boundary Checks (BH 145C desk canvas & Porter B6 log):
        if (/BUFFING SHIFT|PEN 6 WENT NIL WHEN A4 DROPPED|UPSTREAM TINE CLAMPS/i.test(spSrc182)) {
          throw new Error('BH 145C 3D desk pad canvas still leaks BUFFING SHIFT / A4 DROPPED / TINE CLAMPS!');
        }
        if (/two departmental tuning-fork channels \(A4 and D5\)/i.test(spSrc182)) {
          throw new Error('Porter B6 hyperfine log still parenthetically leaks (A4 and D5) before Floor 3 / Level A inspection!');
        }
      }
    }

    if (globalThis.__verifyTextOverflows.length > 0) {
      throw new Error(`Canvas text overflow(s) detected across station: ${JSON.stringify(globalThis.__verifyTextOverflows.slice(0, 5))}`);
    }
  }
}

console.log(`ALL 3D CHECKS PASSED: ${totalPropMeshes} meshes, ${washroomSinkBanks} restroom banks, ${maintInteractables} maintenance bays, ${chalkDustMeshes} chalk spills, East Foyer Ensemble, Bessemer 225C & W3VC 446G/H Minigames verified!`);
process.exit(0);
